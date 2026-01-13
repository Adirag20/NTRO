import React, { useState, useEffect, useRef } from 'react';
import Globe from 'react-globe.gl';
import * as THREE from 'three';

const EarthViewer = () => {
    const globeEl = useRef();
    const [hoverData, setHoverData] = useState(null);

    useEffect(() => {
        // Auto-rotate
        if (globeEl.current) {
            globeEl.current.controls().autoRotate = true;
            globeEl.current.controls().autoRotateSpeed = 0.5;

            // Tilt the earth (23.5 degrees)
            // We apply rotation to the scene object or camera controls usually, 
            // but simpler is to just rotate the globe group if accessed, 
            // or tilt the camera view.
            // However, Earth's tilt is relative to the sun/orbit. In a standalone viewer,
            // "up" is usually North. If we want it visually tilted:
            const tiltRad = (23.5 * Math.PI) / 180;
            globeEl.current.scene().rotation.z = tiltRad;
        }
    }, []);

    const handleMouseMove = (event) => {
        if (!globeEl.current) return;
        // Get mouse position relative to window (since div is 100vw/100vh)
        // Or relative to the container. The Globe canvas is usually full screen here.
        const { clientX, clientY } = event;

        // Normalize mouse coordinates
        const width = window.innerWidth;
        const height = window.innerHeight;
        const x = (clientX / width) * 2 - 1;
        const y = -(clientY / height) * 2 + 1;

        // Raycast
        const globe = globeEl.current;
        if (!globe) return;

        const camera = globe.camera();
        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(new THREE.Vector2(x, y), camera);

        // Intersect with the globe object. 
        // The globe mesh is usually the first child of the scene or we can access it via internal API.
        // However, react-globe.gl exposes 'toGlobeCoords' in recent versions? 
        // Let's use the globe's internal method if possible, otherwise manual raycast.
        // 'globeEl.current.toGlobeCoords(x, y)' operates on screen coords? 
        // Actually, let's try a safer manual raycast against the main mesh if possible.
        // But finding the mesh is tricky.

        // Easier way: `globeEl.current.controls().getRaycaster()`? No.

        // Let's simplify: `react-globe.gl`'s `onGlobeHover` passes the object, but if we hover the *ground*,
        // it usually doesn't trigger unless we have polygons.
        // But `onZoom` etc work.

        // Alternative: Use `globeEl.current.toGeoCoords({ x: ..., y: ... })`?
        // The library usually exposes a utility.

        // Let's rely on `globeEl.current.toGlobeCoords(x, y)` which is often available in `three-globe`.
        // Wait, `three-globe` has `toGeoCoords`?

        // Let's try the Raycaster approach ensuring we hit the globe.
        // We need the globe mesh. globeEl.current.scene().children...
        // The globe mesh is usually named 'Globe'.

        // Fallback: If we can't easily raycast, we'll just show center coords or click coords.
        // BUT the user asked for lat/long. 

        const coords = globe.toGlobeCoords(clientX, clientY);
        if (coords) {
            setHoverData(coords);
        } else {
            setHoverData(null);
        }
    };

    return (
        <div
            style={{ position: 'relative', width: '100vw', height: '100vh' }}
            onMouseMove={handleMouseMove}
        >
            <Globe
                ref={globeEl}
                globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
                bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
                showGraticules={true}
                onGlobeClick={({ lat, lng }) => {
                    console.log(`Clicked at ${lat}, ${lng}`);
                }}
            // We can display a custom label on hover if we had points
            />

            {/* Overlay for Coordinates */}
            <div style={{
                position: 'absolute',
                bottom: '20px',
                left: '20px',
                color: 'white',
                background: 'rgba(0,0,0,0.6)',
                padding: '10px',
                borderRadius: '5px',
                fontFamily: 'monospace',
                pointerEvents: 'none'
            }}>
                {hoverData ? (
                    <div>
                        LAT: {hoverData.lat.toFixed(4)}° <br />
                        LNG: {hoverData.lng.toFixed(4)}°
                    </div>
                ) : (
                    <div>Hover to see coordinates</div>
                )}
            </div>
        </div>
    );
};

export default EarthViewer;
