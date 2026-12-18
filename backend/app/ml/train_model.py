import os
import joblib
import pandas as pd

from sklearn.model_selection import KFold, cross_val_score
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.dummy import DummyRegressor
from sklearn.metrics import mean_absolute_error
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer


BASE_DIR = os.path.dirname(os.path.abspath(__file__))

DATASET_PATH = os.path.join(BASE_DIR, "training_data.csv")
MODEL_PATH = os.path.join(BASE_DIR, "waste_prediction_model.pkl")


# Load Real Dataset
df = pd.read_csv(DATASET_PATH)

print("\nDataset Loaded Successfully!")
print("Dataset Shape:", df.shape)


# Select Features and Target
feature_column = "Bins-No of street bins"
target_column = "Bins-Street sweeping waste (TPD)"

df[feature_column] = pd.to_numeric(
    df[feature_column], errors="coerce"
)

df[target_column] = pd.to_numeric(
    df[target_column], errors="coerce"
)

df = df.dropna(subset=[feature_column, target_column])

X = df[[feature_column]]
y = df[target_column]


# Cross Validation
cv = KFold(n_splits=5, shuffle=True, random_state=42)


models = {
    "Linear Regression": LinearRegression(),

    "Random Forest": RandomForestRegressor(
        n_estimators=200,
        max_depth=3,
        random_state=42
    ),

    "Baseline": DummyRegressor(strategy="mean")
}


results = {}

print("\nModel Evaluation:")

for name, model in models.items():

    pipeline = Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("model", model)
    ])

    scores = cross_val_score(
        pipeline,
        X,
        y,
        cv=cv,
        scoring="neg_mean_absolute_error"
    )

    mae = -scores.mean()

    results[name] = mae

    print(f"{name}: MAE = {mae:.3f} TPD")


# Select Best Model (excluding baseline)
best_model_name = min(
    ["Linear Regression", "Random Forest"],
    key=lambda name: results[name]
)

print("\nBest Model:", best_model_name)


# Train Selected Model on Complete Dataset
final_model = Pipeline([
    ("imputer", SimpleImputer(strategy="median")),
    ("model", models[best_model_name])
])

final_model.fit(X, y)


# Save Model
joblib.dump(final_model, MODEL_PATH)

print("\nModel Trained Successfully!")
print("Model Saved At:", MODEL_PATH)

print("\nTraining Records:", len(df))
print("Input Feature:", feature_column)
print("Prediction Target:", target_column)