// AnatomicalViewer.jsx

import { Canvas } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import { useEffect } from "react";

function Body({ onSelect }) {

    const { scene } = useGLTF("/models/musculos.glb");

    useEffect(() => {

        scene.traverse((obj)=>{

            if(obj.isMesh){

                obj.castShadow=true;
                obj.receiveShadow=true;

            }

        });

    },[scene]);

    return (

        <primitive
            object={scene}

            onClick={(e)=>{

                e.stopPropagation();

                console.log(e.object.name);

                onSelect(e.object);

            }}

        />

    );

}

export default function AnatomicalViewer({onSelect}){

    return(

        <Canvas
            camera={{
                position:[0,1.5,3]
            }}
        >

            <ambientLight intensity={1}/>

            <directionalLight
                intensity={2}
                position={[2,3,2]}
            />

            <Body onSelect={onSelect}/>

            <OrbitControls/>

        </Canvas>

    );

}