import React, { useEffect, useMemo, useState } from 'react';
import { GoogleMapsOverlay } from '@deck.gl/google-maps';
import { HeatmapLayer } from '@deck.gl/aggregation-layers';
import { IconLayer } from '@deck.gl/layers';

class DeckGLErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true };
  }
  componentDidCatch(error, errorInfo) {
    console.error("DeckGL Error:", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

function DeckGLHeatmap({ map, fires, prediction }) {
  const [overlay, setOverlay] = useState(null);

  useEffect(() => {
    if (!map) return;
    const newOverlay = new GoogleMapsOverlay({ layers: [] });
    newOverlay.setMap(map);
    setOverlay(newOverlay);

    return () => {
      newOverlay.setMap(null);
    };
  }, [map]);

  const heatmapData = useMemo(() => {
    if (!fires) return [];
    return fires
      .filter(f => !isNaN(parseFloat(f.latitude)) && !isNaN(parseFloat(f.longitude)))
      .map(f => ({
        position: [parseFloat(f.longitude), parseFloat(f.latitude)],
        weight: parseFloat(f.frp) || 1
      }));
  }, [fires]);

  // Generate a localized wind grid around the selected area
  const windGridData = useMemo(() => {
     if (!prediction || !prediction.weather) return [];
     const lat = parseFloat(prediction.latitude);
     const lon = parseFloat(prediction.longitude);
     const speed = prediction.weather.wind_speed; // km/h
     const direction = prediction.weather.wind_direction || 0;

     // Create a 5x5 grid around the location
     const grid = [];
     const spacing = 0.02; // ~2km spacing
     for (let i = -2; i <= 2; i++) {
        for (let j = -2; j <= 2; j++) {
           grid.push({
              position: [lon + (j * spacing), lat + (i * spacing)],
              direction: direction,
              speed: speed
           });
        }
     }
     return grid;
  }, [prediction]);

  useEffect(() => {
    if (!overlay) return;

    const layers = [];

    if (heatmapData.length > 0) {
      layers.push(new HeatmapLayer({
        id: 'heatmap-layer',
        data: heatmapData,
        getPosition: d => d.position,
        getWeight: d => d.weight,
        radiusPixels: 40,
        intensity: 1,
        threshold: 0.1,
        colorRange: [
          [255, 255, 178],
          [254, 204, 92],
          [253, 141, 60],
          [240, 59, 32],
          [189, 0, 38]
        ]
      }));
    }

    if (windGridData.length > 0) {
      layers.push(new IconLayer({
         id: 'wind-arrows',
         data: windGridData,
         // SVG Data URI for an arrow pointing UP (0 degrees). We'll rotate it.
         iconAtlas: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white"><path d="M12 2L4 10h5v12h6V10h5z"/></svg>',
         iconMapping: {
            arrow: { x: 0, y: 0, width: 24, height: 24, mask: true }
         },
         getIcon: d => 'arrow',
         getPosition: d => d.position,
         getSize: d => Math.max(20, Math.min(60, d.speed * 2)), // Scale based on wind speed
         getColor: d => [200, 230, 255, 200], // Light blue wind arrows
         getAngle: d => d.direction, // DeckGL rotates clockwise
         sizeUnits: 'pixels',
         sizeScale: 1,
      }));
    }

    overlay.setProps({ layers });

  }, [overlay, heatmapData, windGridData]);

  return null;
}

export default function DeckGLHeatmapOverlay(props) {
  return (
    <DeckGLErrorBoundary>
      <DeckGLHeatmap {...props} />
    </DeckGLErrorBoundary>
  );
}
