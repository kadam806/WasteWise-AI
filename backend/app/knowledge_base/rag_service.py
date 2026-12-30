
import os
from threading import Lock

from dotenv import load_dotenv
from google import genai

from langchain_chroma import Chroma
from langchain_core.documents import Document
from langchain_google_genai import GoogleGenerativeAIEmbeddings

load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")

if not API_KEY:
    raise ValueError("GEMINI_API_KEY is missing in environment variables.")

# Gemini client
client = genai.Client(api_key=API_KEY)

# ChromaDB storage location
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CHROMA_PATH = os.path.join(BASE_DIR, "chroma_db")

# Gemini Embeddings
embeddings = GoogleGenerativeAIEmbeddings(
    model="gemini-embedding-001",
    google_api_key=API_KEY
)

# Waste management knowledge documents
knowledge_documents = [

    Document(
        page_content="""
        Waste segregation means separating waste into different categories.
        The main categories are wet waste, dry waste and hazardous waste.
        Segregation makes recycling and waste processing easier.
        """,
        metadata={"topic": "Waste Segregation"}
    ),

    Document(
        page_content="""
        Wet waste includes vegetable peels, fruit peels, leftover food,
        tea leaves and other biodegradable kitchen waste.
        Wet waste can be processed through composting.
        """,
        metadata={"topic": "Wet Waste"}
    ),

    Document(
        page_content="""
        Dry waste includes paper, cardboard, plastic bottles,
        metal cans and glass.
        Clean and recyclable dry waste should be separated
        and sent for recycling.
        """,
        metadata={"topic": "Dry Waste"}
    ),

    Document(
        page_content="""
        Hazardous waste includes batteries, chemicals, paint containers,
        expired medicines and certain electronic waste.
        It should not be mixed with regular household waste.
        It requires appropriate special handling and disposal.
        """,
        metadata={"topic": "Hazardous Waste"}
    ),

    Document(
        page_content="""
        Composting is a natural process that converts biodegradable
        organic waste into nutrient-rich compost.
        Kitchen waste such as fruit peels, vegetable scraps
        and dry leaves can be composted.
        """,
        metadata={"topic": "Composting"}
    ),

    Document(
        page_content="""
        Recycling is the process of converting used materials
        into new products.
        Paper, cardboard, glass, metal and suitable plastics
        can be recycled.
        Recycling reduces landfill waste and saves resources.
        """,
        metadata={"topic": "Recycling"}
    ),

    Document(
        page_content="""
        Citizens can reduce household waste by avoiding
        single-use plastics, reusing materials,
        carrying reusable bags and separating waste at source.
        Food waste can be reduced through proper meal planning.
        """,
        metadata={"topic": "Waste Reduction"}
    ),

    Document(
        page_content="""
        WasteWise AI is a software-based smart waste management system.
        It provides area-wise waste prediction, complaint management,
        AI chatbot assistance, analytics and collection route planning.
        It uses software data and machine learning.
        """,
        metadata={"topic": "WasteWise AI"}
    ),

    Document(
        page_content="""
        Citizens can report garbage collection problems
        through the WasteWise AI complaint management system.
        They can submit complaint details for administrative review.
        Complaint status can be updated by authorized staff.
        """,
        metadata={"topic": "Garbage Complaints"}
    ),

    Document(
        page_content="""
        Waste collection priority in WasteWise AI is classified
        using configured thresholds.
        Low priority means predicted waste below 3 tonnes per day.
        Medium priority means 3 to below 7 tonnes per day.
        High priority means 7 tonnes per day or more.
        These are initial project rules, not official municipal standards.
        """,
        metadata={"topic": "Collection Priority"}
    )
]


# =====================================
# CHROMADB INITIALIZATION
# =====================================

vector_store = None
vector_store_lock = Lock()


def initialize_vector_store():

    vector_store = Chroma(
        collection_name="wastewise_knowledge",
        embedding_function=embeddings,
        persist_directory=CHROMA_PATH
    )

    # Add documents only when collection is empty
    if vector_store._collection.count() == 0:

        vector_store.add_documents(knowledge_documents)

        print("WasteWise Knowledge Base Created Successfully!")

    else:
        print("Existing Knowledge Base Loaded Successfully!")

    return vector_store


# =====================================
# LAZY LOAD VECTOR DATABASE
# =====================================

def get_vector_store():

    global vector_store

    if vector_store is None:

        with vector_store_lock:

            if vector_store is None:

                print("Initializing WasteWise Knowledge Base...")

                vector_store = initialize_vector_store()

    return vector_store


# =====================================
# RETRIEVE RELEVANT INFORMATION
# =====================================

def retrieve_context(question: str):

    db = get_vector_store()

    results = db.similarity_search(
        question,
        k=3
    )

    if not results:
        return ""

    context = "\n\n".join(
        document.page_content
        for document in results
    )

    return context


# =====================================
# GENERATE RAG RESPONSE
# =====================================

def generate_rag_response(
    question: str,
    language: str = "English"
):

    context = retrieve_context(question)

    prompt = f"""
    You are WasteWise AI, a waste management assistant.

    Answer the user's question using the retrieved knowledge below.

    Retrieved Knowledge:
    {context}

    Instructions:
    1. Give clear and helpful answers.
    2. Use simple language.
    3. Prefer information from the retrieved knowledge.
    4. Do not invent municipal or real-time information.
    5. If the knowledge is insufficient, clearly say so.
    6. You may provide general waste-management guidance
       when relevant, but do not present it as retrieved project data.
    7. Answer in the requested language.

    Response Language: {language}

    User Question:
    {question}
    """

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt
    )

    if not response.text:
        return "Sorry, I could not generate a response."

    return response.text.strip()


# =====================================
# LOCAL TESTING
# =====================================

if __name__ == "__main__":

    question = "What is waste segregation?"

    print("\nSearching WasteWise Knowledge Base...")

    answer = generate_rag_response(
        question,
        "English"
    )

    print("\nWasteWise AI RAG Response")
    print("-------------------------")
    print(answer)
