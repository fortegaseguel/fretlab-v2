import { defineConfig } from "vite";
import { alphaTab } from "@coderline/alphatab-vite";
export default defineConfig({plugins:[alphaTab()],server:{proxy:{"/api/voice":{target:"http://127.0.0.1:5002"},"/api":{target:"http://127.0.0.1:8788",xfwd:true}}},preview:{proxy:{"/api/voice":{target:"http://127.0.0.1:5002"},"/api":{target:"http://127.0.0.1:8788"}}},optimizeDeps:{exclude:["@coderline/alphatab"]}});
