import pandas as pd
import numpy as np
import os

def generate_wildfire_dataset(num_samples=10000, output_file="wildfire_data.csv"):
    np.random.seed(42)
    
    # Generate base features
    # Temperature (Celsius)
    temp = np.random.uniform(10, 45, num_samples)
    # Humidity (%)
    humidity = np.random.uniform(5, 80, num_samples)
    # Wind Speed (km/h)
    wind_speed = np.random.uniform(0, 80, num_samples)
    # Rainfall (mm in last 24h)
    rainfall = np.random.exponential(scale=2, size=num_samples)
    # Vegetation Index (NDVI: -1 to 1, higher means more green/wet, lower means dry)
    ndvi = np.random.uniform(-0.2, 0.8, num_samples)
    # Slope (degrees)
    slope = np.random.uniform(0, 45, num_samples)
    # Fire Radiative Power (MW) - initial detection strength
    frp = np.random.uniform(10, 500, num_samples)
    
    # Calculate Risk Score (Heuristic for labeling)
    # High temp, low humidity, high wind, low rainfall, low ndvi, high slope increase risk
    risk_score = (
        (temp / 45) * 0.25 + 
        (1 - humidity / 100) * 0.20 + 
        (wind_speed / 80) * 0.20 +
        np.exp(-rainfall) * 0.15 +
        (1 - ndvi) * 0.10 +
        (slope / 45) * 0.10
    )
    
    # Target 1: Spread Probability (0 to 1)
    spread_probability = np.clip(risk_score + np.random.normal(0, 0.05, num_samples), 0, 1)
    
    # Target 2: Estimated Burn Area (Acres after 24h)
    # Scales with initial FRP and spread probability
    base_area = (risk_score * 5000) * (frp / 100)
    burn_area = np.clip(base_area + np.random.normal(0, 500, num_samples), 10, 50000)
    
    df = pd.DataFrame({
        'temperature': temp,
        'humidity': humidity,
        'wind_speed': wind_speed,
        'rainfall': rainfall,
        'ndvi': ndvi,
        'slope': slope,
        'frp': frp,
        'spread_probability': spread_probability,
        'estimated_burn_area': burn_area
    })
    
    # Ensure directory exists
    os.makedirs(os.path.dirname(output_file), exist_ok=True)
    
    df.to_csv(output_file, index=False)
    print(f"Generated {num_samples} samples and saved to {output_file}")

if __name__ == "__main__":
    current_dir = os.path.dirname(os.path.abspath(__file__))
    output_path = os.path.join(current_dir, 'wildfire_data.csv')
    generate_wildfire_dataset(15000, output_path)
