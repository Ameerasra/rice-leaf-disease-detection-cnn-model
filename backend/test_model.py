import tensorflow as tf
import json
import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

model_path = os.path.join(BASE_DIR, "models", "rice_disease_model.keras")
class_names_path = os.path.join(BASE_DIR, "backend", "class_names.json")

model = tf.keras.models.load_model(model_path)

with open(class_names_path, "r") as file:
    class_names = json.load(file)

print("Model loaded successfully!")
print("Number of disease classes:", len(class_names))
print("Disease classes:", class_names)