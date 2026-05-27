from flask import Flask, request, jsonify
from flask_cors import CORS
from tensorflow.keras.models import load_model
from tensorflow.keras.preprocessing import image
from PIL import Image
import numpy as np
import io

app = Flask(__name__)
CORS(app)

MODEL_PATH = 'cancer_detector_model.h5'
IMG_SIZE = (224, 224)

print("Chargement du modele OncoVision AI...")
model = load_model(MODEL_PATH)
print("Modele charge avec succes !")


@app.route('/', methods=['GET'])
def home():
    return jsonify({
        'status': 'ok',
        'service': 'OncoVision AI Backend',
        'model': 'MobileNetV2 - Cancer Detection',
        'version': '1.0.0'
    })


@app.route('/predict', methods=['POST'])
def predict():
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'Aucune image fournie'}), 400

        file = request.files['image']
        img_bytes = file.read()
        img = Image.open(io.BytesIO(img_bytes)).convert('RGB')
        img = img.resize(IMG_SIZE)

        img_array = image.img_to_array(img) / 255.0
        img_array = np.expand_dims(img_array, axis=0)

        prediction_value = float(model.predict(img_array, verbose=0)[0][0])

        if prediction_value > 0.5:
            prediction = 'Malin'
            confidence = prediction_value
        else:
            prediction = 'Benin'
            confidence = 1 - prediction_value

        response = {
            'prediction': prediction,
            'confidence': round(confidence, 4),
            'raw_value': round(prediction_value, 4)
        }

        print(f"Prediction: {prediction} ({confidence*100:.1f}%)")
        return jsonify(response)

    except Exception as e:
        print(f"Erreur: {str(e)}")
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    print("OncoVision AI Backend demarre sur http://localhost:5000")
    app.run(host='0.0.0.0', port=5000, debug=True)
