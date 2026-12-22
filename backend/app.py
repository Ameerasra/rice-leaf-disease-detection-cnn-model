
import os
import json
import numpy as np
import tensorflow as tf

from flask import Flask, request, jsonify
from flask_cors import CORS


# Initialize Flask application
app = Flask(__name__)
CORS(app)

# Define project paths
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

MODEL_PATH = os.path.join(
    BASE_DIR, "models", "rice_disease_cnn_improved.keras"
)

CLASS_NAMES_PATH = os.path.join(
    BASE_DIR, "backend", "class_names_improved.json"
)

# Load trained model and class names
model = tf.keras.models.load_model(MODEL_PATH)

with open(CLASS_NAMES_PATH, "r") as file:
    class_names = json.load(file)


IMG_SIZE = 224

# Image preprocessing

def preprocess_image(image_file):
    # Read image bytes
    image_bytes = image_file.read()

    # Decode image using TensorFlow
    image = tf.io.decode_image(
        image_bytes,
        channels=3,
        expand_animations=False
    )

    image.set_shape([None, None, 3])

    # Resize using the same method as training
    image = tf.image.resize(
        image,
        [IMG_SIZE, IMG_SIZE]
    )

    # Normalize pixel values
    image = image / 255.0

    # Add batch dimension
    image = tf.expand_dims(image, axis=0)

    return image


# Home route
@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "Rice Leaf Disease Detection API is running"
    })

# Disease prediction route
@app.route("/predict", methods=["POST"])
def predict():

    if "file" not in request.files:
        return jsonify({"error": "No image file provided"}), 400

    image_file = request.files["file"]

    if image_file.filename == "":
        return jsonify({"error": "No image selected"}), 400

    try:
        processed_image = preprocess_image(image_file)

        predictions = model.predict(processed_image, verbose=0)
        for i, probability in enumerate(predictions[0]):
            print(f"{class_names[i]}: {probability * 100:.2f}%")

        predicted_index = int(np.argmax(predictions[0]))
        confidence = float(predictions[0][predicted_index])

        predicted_class = class_names[predicted_index]

        return jsonify({
            "predicted_class": predicted_class,
            "confidence": round(confidence * 100, 2)
        })

    except Exception:
        return jsonify({
            "error": "Unable to process the uploaded image"
        }), 400

if __name__ == "__main__":
    app.run(debug=True, port=5000)