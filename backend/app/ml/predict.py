import os
import joblib
import pandas as pd

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

MODEL_PATH = os.path.join(
    BASE_DIR,
    "waste_prediction_model.pkl"
)

# Load trained ML model
if not os.path.exists(MODEL_PATH):
    raise FileNotFoundError(
        "Trained model not found. Run train_model.py first."
    )

model = joblib.load(MODEL_PATH)


def get_collection_priority(waste):

    # Initial operational thresholds.
    # These are rules, not ML predictions.

    if waste < 3:
        return "Low"

    elif waste < 7:
        return "Medium"

    else:
        return "High"


def predict_waste(number_of_bins):

    if number_of_bins <= 0:
        raise ValueError("Number of bins must be greater than zero.")

    input_data = pd.DataFrame({
        "Bins-No of street bins": [number_of_bins]
    })

    prediction = model.predict(input_data)[0]

    prediction = max(0, float(prediction))

    priority = get_collection_priority(prediction)

    return {
        "number_of_bins": number_of_bins,
        "predicted_waste_tpd": round(prediction, 2),
        "collection_priority": priority,
        "unit": "Tonnes Per Day"
    }


if __name__ == "__main__":

    result = predict_waste(170)

    print("\nWaste Prediction Result")
    print("-----------------------")

    for key, value in result.items():
        print(f"{key}: {value}")