"use client";

import dynamic from "next/dynamic";

// three.js touches window/WebGL, so the canvas renders in the browser only.
const SceneClient = dynamic(() => import("./Scene"), { ssr: false });

export default SceneClient;
