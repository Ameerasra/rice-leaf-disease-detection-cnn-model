
import requests

# Path to a sample rice leaf image
image_path = r"D:\Rice-Leaf-Disease-Detection\frontend\src\App.css"

# Send image to Flask API
with open(image_path, "rb") as image:
    response = requests.post(
        "http://127.0.0.1:5000/predict",
        files={"file": image}
    )

# Display prediction result
print("Status Code:", response.status_code)
print("Prediction Result:", response.json())
