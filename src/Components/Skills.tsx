import { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import Title from "./Title";
import { initSkillSphere } from "../helper/sphere";
import usePlaybackEligibility from "../hooks/usePlaybackEligibility";
import StageReveal from "./StageReveal";
import PipelineArtwork from "./PipelineArtwork";
import { additionalTechnologies, coreExpertise } from "../data/skills";
import ExternalLink from "./ExternalLink";
import { liquidGlassSurface, liquidGlassSelected } from "../styles/shared";
import type { SkillSection } from "../types/portfolio";

export const STAGES = [
  { name: "Ingest", artwork: "ingest" as const, title: "Start with the right signal.", text: "Bring application events, database changes, and messages into a dependable ingestion layer.", tools: "Kafka · Pub/Sub · Python" },
  { name: "Process", artwork: "process" as const, title: "Turn data into something useful.", text: "Transform raw events into trusted datasets with scalable processing and dependable orchestration.", tools: "Spark · Dataflow · Airflow · dbt" },
  { name: "Store", artwork: "database" as const, title: "Give every dataset a home.", text: "Design warehouses, lakehouses, and search systems around how people need to use their data.", tools: "Snowflake · Databricks · OpenSearch" },
  { name: "Observe", artwork: "observe" as const, title: "Know how your platform performs.", text: "Make reliability visible with monitoring, data quality checks, and dashboards that help teams act.", tools: "Grafana · Kibana · Azure Monitor" },
];

function SkillSphere() {
  useEffect(() => initSkillSphere(), []);
  return (
    <div id="mainSphereContainer">
      <canvas id="myCanvas" aria-hidden="true" />
      <div id="svg-container" style={{ display: "none" }}>
        <svg viewBox="0 0 128 128"><g fill="#00979C" fillRule="evenodd"><path d="M.316 55.504v-9.555c.223-.125.164-.355.207-.547C3.531 32.316 11.734 24.45 24.668 21.31c1.133-.274 2.32-.247 3.422-.653h6.37c.145.274.415.164.63.188 6.422.687 12.203 2.957 17.316 6.914 4.364 3.37 7.84 7.547 10.938 12.058.383.559.566.575.953.004 1.773-2.61 3.707-5.097 5.86-7.41 5.35-5.738 11.706-9.695 19.511-11.144 1.172-.22 2.383-.207 3.52-.61h6.19c.13.23.36.157.556.18 1.843.207 3.664.547 5.453 1.062 13.449 3.864 22.933 16.184 22.136 30.133-.668 11.645-6.562 20.032-16.78 25.418-5.157 2.719-10.75 3.489-16.524 3.375-7.625-.148-14.254-2.77-19.969-7.773-3.965-3.469-7.082-7.64-9.945-12.016-.426-.652-.59-.57-.973.02-1.812 2.789-3.758 5.492-5.96 8-3.868 4.406-8.337 8-13.93 9.96-6.915 2.422-13.965 2.516-20.954.54C12.414 76.707 5.468 70.3 1.723 60.48c-.618-1.617-.875-3.335-1.407-4.976zm31.79 14.684c5.734.238 10.62-1.688 14.765-5.543 4.324-4.024 7.383-9.004 10.488-13.946.188-.297.13-.531-.05-.808-2.645-4.121-5.356-8.203-8.934-11.602-6.883-6.543-14.992-8.742-24.04-5.852C16.778 34.855 12 40.234 10.884 48.22c-1.043 7.445 1.855 13.457 7.812 17.941 3.965 2.988 8.532 4.164 13.41 4.028zm63.347 0c2.246.058 4.457-.09 6.59-.731 7.82-2.332 13.105-7.293 14.578-15.43 1.469-8.105-1.668-14.593-8.39-19.226-7.493-5.168-18.415-4.66-26.055 1.023-5.074 3.774-8.524 8.91-11.875 14.133-.196.3-.145.531.027.805 2.688 4.3 5.379 8.597 8.863 12.324 4.407 4.715 9.704 7.394 16.262 7.102z" /><path d="M31.977 47.543c3.238 0 6.48.023 9.718-.02.758-.011.953.223.907.942a19.358 19.358 0 000 2.734c.054.758-.149 1.004-.954.996-4.3-.043-8.601-.023-12.898-.023-2.18 0-4.36-.031-6.535.02-.762.019-.957-.235-.914-.95.058-.937.05-1.887 0-2.828-.035-.676.16-.898.87-.89 3.267.042 6.54.019 9.806.019z" /></g></svg>
        <svg viewBox="0 0 128 128"><path fill="#659AD3" d="M115.4 30.7L67.1 2.9c-.8-.5-1.9-.7-3.1-.7-1.2 0-2.3.3-3.1.7l-48 27.9c-1.7 1-2.9 3.5-2.9 5.4v55.7c0 1.1.2 2.4 1 3.5l106.8-62c-.6-1.2-1.5-2.1-2.4-2.7z" /><path fill="#03599C" d="M10.7 95.3c.5.8 1.2 1.5 1.9 1.9l48.2 27.9c.8.5 1.9.7 3.1.7 1.2 0 2.3-.3 3.1-.7l48-27.9c1.7-1 2.9-3.5 2.9-5.4V36.1c0-.9-.1-1.9-.6-2.8l-106.6 62z" /><path fill="#fff" d="M85.3 76.1C81.1 83.5 73.1 88.5 64 88.5c-13.5 0-24.5-11-24.5-24.5s11-24.5 24.5-24.5c9.1 0 17.1 5 21.3 12.5l13-7.5c-6.8-11.9-19.6-20-34.3-20-21.8 0-39.5 17.7-39.5 39.5s17.7 39.5 39.5 39.5c14.6 0 27.4-8 34.2-19.8l-12.9-7.6z" /></svg>
        <svg viewBox="0 0 128 128"><path fill="#67995D" d="M49.66 53.23h1.14l8.19 21.57H58l-2.79-7.35H45.16l-2.82 7.35h-.99l8.31-21.57z" /></svg>
        <svg viewBox="0 0 128 128"><g fill="#FFF"><path fillRule="evenodd" clipRule="evenodd" d="M64 1.512c-23.493 0-42.545 19.047-42.545 42.545 0 18.797 12.19 34.745 29.095 40.37 2.126.394 2.907-.923 2.907-2.047 0-1.014-.04-4.366-.058-7.92-11.837 2.573-14.334-5.02-14.334-5.02-1.935-4.918-4.724-6.226-4.724-6.226-3.86-2.64.29-2.586.29-2.586 4.273.3 6.523 4.385 6.523 4.385 3.794 6.504 9.953 4.623 12.38 3.536.383-2.75 1.485-4.628 2.702-5.69-9.45-1.075-19.384-4.724-19.384-21.026 0-4.645 1.662-8.44 4.384-11.42-.442-1.072-1.898-5.4.412-11.26 0 0 3.572-1.142 11.7 4.363 3.395-.943 7.035-1.416 10.65-1.432 3.616.017 7.258.49 10.658 1.432 8.12-5.504 11.688-4.362 11.688-4.362 2.316 5.86.86 10.187.418 11.26 2.728 2.978 4.378 6.774 4.378 11.42 0 16.34-9.953 19.938-19.427 20.99 1.526 1.32 2.886 3.91 2.886 7.88 0 5.692-.048 10.273-.048 11.674 0 1.13.766 2.458 2.922 2.04 16.896-5.632 29.07-21.574 29.07-40.365C106.545 20.56 87.497 1.512 64 1.512z" /></g></svg>
        <svg viewBox="0 0 128 128"><g fill="#f58220"><path d="M39.25 59.42l7.69-49.28c.27-1.68 2.52-2.08 3.31-.57l8.26 15.47-19.26 34.38zm54.67 11.97L86.58 26c-.22-1.41-1.99-1.99-3.01-.97L37.35 71.39l25.59 14.36c1.59.88 3.58.88 5.17 0l25.81-14.36zM73.14 31.8l-5.92-11.27c-.66-1.28-2.47-1.28-3.14 0l-26.03 46.4L73.14 31.8z" /></g></svg>
        <svg viewBox="0 0 128 128"><g fill="#61DAFB"><path d="M54.7 47.5a9.3 9.3 0 1 0 18.6 0a9.3 9.3 0 1 0-18.6 0" /><path d="M64 81.7C71.3 88.8 78.5 93 84.3 93c1.9 0 3.7-.4 5.2-1.3 5.2-3 7.1-10.5 5.3-21.2-.3-1.9-.7-3.8-1.2-5.8 2-.6 3.8-1.2 5.6-1.8 10.1-3.9 15.7-9.3 15.7-15.2 0-6-5.6-11.4-15.7-15.2-1.8-.7-3.6-1.3-5.6-1.8.5-2 .9-3.9 1.2-5.8 1.7-10.9-.2-18.5-5.4-21.5-1.5-.9-3.3-1.3-5.2-1.3-5.7 0-13 4.2-20.3 11.3C56.7 6.3 49.5 2.1 43.7 2.1c-1.9 0-3.7.4-5.2 1.3-5.2 3-7.1 10.5-5.3 21.2.3 1.9.7 3.8 1.2 5.8-2 .6-3.8 1.2-5.6 1.8-10.1 3.9-15.7 9.3-15.7 15.2 0 6 5.6 11.4 15.7 15.2 1.8.7 3.6 1.3 5.6 1.8-.5 2-.9 3.9-1.2 5.8-1.7 10.7.2 18.3 5.3 21.2 1.5.9 3.3 1.3 5.2 1.3 5.8.2 13-4 20.3-11z" /></g></svg>
        <svg viewBox="0 0 128 128"><path fill="#83CD29" d="M112.771 30.334L68.674 4.729c-2.781-1.584-6.402-1.584-9.205 0L14.901 30.334C12.031 31.985 10 35.088 10 38.407v51.142c0 3.319 2.084 6.423 4.954 8.083l11.775 6.688c5.628 2.772 7.617 2.772 10.178 2.772 8.333 0 13.093-5.039 13.093-13.828v-50.49c0-.713-.371-1.774-1.071-1.774h-5.623C42.594 41 41 42.061 41 42.773v50.49c0 3.896-3.524 7.773-10.11 4.48L18.723 90.73c-.424-.23-.723-.693-.723-1.181V38.407c0-.482.555-.966.982-1.213l44.424-25.561c.415-.235 1.025-.235 1.439 0l43.882 25.555c.42.253.272.722.272 1.219v51.142c0 .488.183.963-.232 1.198l-44.086 25.576c-.378.227-.847.227-1.261 0l-11.307-6.749c-.341-.198-.746-.269-1.073-.086-3.146 1.783-3.726 2.02-6.677 3.043-.726.253-1.797.692.41 1.929l14.798 8.754a9.294 9.294 0 004.647 1.246c1.642 0 3.25-.426 4.667-1.246l43.885-25.582c2.87-1.672 4.23-4.764 4.23-8.083V38.407c0-3.319-1.36-6.414-4.229-8.073z" /></svg>
        <svg viewBox="0 0 128 128"><path fill="#050606" d="M42.489 5.002c-.606.018-1.258.239-1.998.814-1.813-.689-3.57-.928-5.142.474L64 114.64h.224L42.489 5.002z" /><path fill="#63c54d" d="M34.04 15.95c11.373 5.774 17.984 10.447 21.606 14.426-1.854 7.323-11.531 7.657-15.07 7.451z" /><path fill="#c51850" d="M77.913 90.52c.04 6.833-6.028 12.402-13.551 12.438-7.524.036-13.655-5.474-13.695-12.308v-.13c-.04-6.834 6.027-12.403 13.551-12.439 7.524-.036 13.655 5.474 13.695 12.308v.13z" /></svg>
        <svg viewBox="0 0 128 128"><path fill="#6181B6" d="M64 33.039C30.26 33.039 2.906 46.901 2.906 64S30.26 94.961 64 94.961 125.094 81.099 125.094 64 97.74 33.039 64 33.039z" /></svg>
        <svg viewBox="0 0 128 128"><g fillRule="evenodd" clipRule="evenodd"><path fill="#386f9f" d="M51.834 23.017c3.756 0 7.512.058 11.263-.04.995-.026 2.78.797 2.7-1.271-.061-1.683-1.622-1.074-2.568-1.089-4.237-.067-8.488-.228-12.708.037-3.003.187-3.888-.953-3.511-3.707.13-.95.005-1.934.025-2.902.132-6.446 1.69-8.64 7.942-10.23 6.888-1.75 13.937-1.692 20.806-.184 6.175 1.356 8.74 6.16 8.428 10.604-.38 5.423-.086 10.893-.091 16.343-.009 6.853-3.55 10.49-10.459 10.585-5.69.078-11.387.14-17.074-.018-6.778-.19-11.75 5.44-11.784 11.82 0 .484.083.984-.013 1.451-.488 2.343 1.462 6.13-1.022 6.826-3.78 1.062-8.206 1.062-11.54-2.311-1.13-1.14-2.082-2.417-2.584-3.893-2.679-7.865-3.102-15.83-.58-23.818 1.572-4.986 5.848-8.087 11.145-8.176 3.874-.065 7.749-.013 11.623-.013l.002-.014z" /><path fill="#ffcf46" d="M80.824 61.572c-4.24 0-8.482-.037-12.722.03-.955.012-2.557-.592-2.607 1.041-.056 1.852 1.663 1.37 2.755 1.381 4.24.053 8.484.098 12.723-.02 2.178-.06 3.067.357 3.23 2.925.737 11.625-4.308 12.63-13.613 14.745-5.338 1.213-11.061.57-16.325-1.788-4.353-1.947-7.024-4.753-6.687-10.007.334-5.186.39-10.439-.009-15.62-.48-6.253 3.41-10.852 10.975-10.854 5.09-.001 10.214-.389 15.26.075 7.215.662 12.872-5.592 13.12-12.864.01-.241-.052-.5.01-.724.636-2.235-1.626-5.557 1.4-6.686 4.573-1.705 9.73.087 12.066 3.557 2.945 4.369 3.343 9.51 3.819 14.53.515 5.411-1.003 10.505-3.276 15.386-1.544 3.31-4.14 4.91-7.757 4.915-4.12.003-8.239 0-12.36 0z" /></g></svg>
        <svg viewBox="0 0 128 128"><path fill="#68217a" d="M95 2.3l30.5 12.3v98.7l-30.7 12.4-49-48.7-31 24.1-12.3-6.2V33.1l12.3-5.9 31 24.3zM14.8 45.7v37.5l18.5-19zm48.1 18.5l31.9 25.1V39z" /></svg>
        <svg viewBox="0 0 128 128"><path fill="#DD4814" d="M64.02 1.596c-24.36 0-44.107 19.747-44.107 44.107 0 24.356 19.747 44.105 44.107 44.105 24.359 0 44.106-19.749 44.106-44.105 0-24.36-19.747-44.107-44.106-44.107z" /></svg>
        <svg viewBox="0 0 128 128"><path fill="#00618A" d="M2.001 90.458h4.108V74.235l6.36 14.143c.75 1.712 1.777 2.317 3.792 2.317s3.003-.605 3.753-2.317l6.36-14.143v16.223h4.108V74.262z" /><path fill="#E48E00" d="M56.63 90.458h11.812c1.383 0 2.727-.289 3.793-.789 1.777-.816 2.646-1.922 2.646-3.372v-3.002z" /></svg>
        <svg viewBox="0 0 128 128"><path fill="#cb3837" d="M2 38.5h124v43.71H64v7.29H36.44v-7.29H2zm6.89 36.43h13.78V53.07h6.89v21.86h6.89V45.79H8.89zm34.44-29.14v36.42h13.78v-7.28h13.78V45.79zm13.78 7.29H64v14.56h-6.89zm20.67-7.29v29.14h13.78V53.07h6.89v21.86h6.89V53.07h6.89v21.86h6.89V45.79z" /></svg>
        <svg viewBox="0 0 128 128"><path fill="#9B4F96" d="M115.4 30.7L67.1 2.9c-.8-.5-1.9-.7-3.1-.7-1.2 0-2.3.3-3.1.7l-48 27.9c-1.7 1-2.9 3.5-2.9 5.4v55.7c0 1.1.2 2.4 1 3.5l106.8-62c-.6-1.2-1.5-2.1-2.4-2.7z" /><path fill="#68217A" d="M10.7 95.3c.5.8 1.2 1.5 1.9 1.9l48.2 27.9c.8.5 1.9.7 3.1.7 1.2 0 2.3-.3 3.1-.7l48-27.9c1.7-1 2.9-3.5 2.9-5.4V36.1c0-.9-.1-1.9-.6-2.8l-106.6 62z" /><path fill="#fff" d="M85.3 76.1C81.1 83.5 73.1 88.5 64 88.5c-13.5 0-24.5-11-24.5-24.5s11-24.5 24.5-24.5c9.1 0 17.1 5 21.3 12.5l13-7.5c-6.8-11.9-19.6-20-34.3-20-21.8 0-39.5 17.7-39.5 39.5s17.7 39.5 39.5 39.5c14.6 0 27.4-8 34.2-19.8l-12.9-7.6z" /></svg>
        <svg viewBox="0 0 128 128"><path fill="#0074BD" d="M52.581 67.817s-3.284 1.911 2.341 2.557c6.814.778 10.297.666 17.805-.753 0 0 1.979 1.237 4.735 2.309-16.836 7.213-38.104-.418-24.881-4.113z" /><path fill="#EA2D2E" d="M67.865 42.431c4.151 4.778-1.088 9.074-1.088 9.074s10.533-5.437 5.696-12.248c-4.519-6.349-7.982-9.502 10.771-20.378.001 0-29.438 7.35-15.379 23.552z" /></svg>
        <svg viewBox="0 0 128 128"><path fillRule="evenodd" clipRule="evenodd" fill="#FAA625" d="M1 1v125.792c1 .082.99.235 1.359.235 36.269.011 72.665.011 108.934.011 4.994 0 9.859.004 14.854-.011.328-.001.854-.153.854-.235L127 1H1z" /></svg>
        <svg viewBox="0 0 128 128"><path fill="#fff" d="M44.59 4.21a63.28 63.28 0 004.33 120.9 67.6 67.6 0 0032.36.35 57.13 57.13 0 0025.9-13.46 57.44 57.44 0 0016-26.26 74.33 74.33 0 001.61-33.58H65.27v24.69h34.47a29.72 29.72 0 01-12.66 19.52 36.16 36.16 0 01-13.93 5.5 41.29 41.29 0 01-15.1 0A37.16 37.16 0 0144 95.74a39.3 39.3 0 01-14.5-19.42 38.31 38.31 0 010-24.63 39.25 39.25 0 019.18-14.91A37.17 37.17 0 0176.13 27a34.28 34.28 0 0113.64 8q5.83-5.8 11.64-11.63c2-2.09 4.18-4.08 6.15-6.22A61.22 61.22 0 0087.2 4.59a64 64 0 00-42.61-.38z" /><path fill="#e33629" d="M44.59 4.21a64 64 0 0142.61.37 61.22 61.22 0 0120.35 12.62c-2 2.14-4.11 4.14-6.15 6.22Q95.58 29.23 89.77 35a34.28 34.28 0 00-13.64-8 37.17 37.17 0 00-37.46 9.74 39.25 39.25 0 00-9.18 14.91L8.76 35.6A63.53 63.53 0 0144.59 4.21z" /><path fill="#f8bd00" d="M3.26 51.5a62.93 62.93 0 015.5-15.9l20.73 16.09a38.31 38.31 0 000 24.63q-10.36 8-20.73 16.08a63.33 63.33 0 01-5.5-40.9z" /><path fill="#587dbd" d="M65.27 52.15h59.52a74.33 74.33 0 01-1.61 33.58 57.44 57.44 0 01-16 26.26c-6.69-5.22-13.41-10.4-20.1-15.62a29.72 29.72 0 0012.66-19.54H65.27c-.01-8.22 0-16.45 0-24.68z" /><path fill="#319f43" d="M8.75 92.4q10.37-8 20.73-16.08A39.3 39.3 0 0044 95.74a37.16 37.16 0 0014.08 6.08 41.29 41.29 0 0015.1 0 36.16 36.16 0 0013.93-5.5c6.69 5.22 13.41 10.4 20.1 15.62a57.13 57.13 0 01-25.9 13.47 67.6 67.6 0 01-32.36-.35 63 63 0 01-23-11.59A63.73 63.73 0 018.75 92.4z" /></svg>
        <svg viewBox="0 0 128 128"><path fill="#F0DB4F" d="M2 1v125h125V1H2z" /></svg>
        <svg viewBox="0 0 128 128"><path fill="#DD80BC" d="M126.2.7H2.1C1.7.7 1 .9 1 1v126h126V1c0-.1-.4-.3-.8-.3z" /></svg>
        <svg viewBox="0 0 128 128"><path fill="#2489ca" d="M3.656 45.043s-3.027-2.191.61-5.113l8.468-7.594s2.426-2.559 4.989-.328l78.175 59.328v28.45s-.039 4.468-5.757 3.976z" /><path fill="#1070b3" d="M23.809 63.379L3.656 81.742s-2.07 1.543 0 4.305l9.356 8.527s2.222 2.395 5.508-.328l21.359-16.238z" /><path fill="#0877b9" d="M59.184 63.531l36.953-28.285-.239-28.297S94.32.773 89.055 3.99L39.879 48.851z" /><path fill="#3c99d4" d="M90.14 123.797c2.145 2.203 4.747 1.48 4.747 1.48l28.797-14.222c3.687-2.52 3.171-5.645 3.171-5.645V20.465c0-3.735-3.812-5.024-3.812-5.024L98.082 3.38c-5.453-3.379-9.027.61-9.027.61s4.593-3.317 6.843 2.96v112.317c0 .773-.164 1.53-.492 2.214-.656 1.332-2.086 2.57-5.504 2.051z" /></svg>
        <svg viewBox="0 0 128 128"><path fill="#E44D26" d="M19.569 27l8.087 89.919 36.289 9.682 36.39-9.499L108.431 27H19.569z" /></svg>
        <svg viewBox="0 0 128 128"><path fill="#1572B6" d="M19.67 26l8.069 90.493 36.206 10.05 36.307-10.063L108.33 26H19.67z" /></svg>
        <svg viewBox="0 0 128 128"><path fill="#F7A80D" d="M38.089 77.466l-11.4 4.896 10.559 4.514 12.241-4.514-11.4-4.896z" /></svg>
        <svg viewBox="0 0 128 128"><path fill="#f58220" d="M27.35 80.52l10.68-68.44c.37-2.33 3.5-2.89 4.6-.8l11.48 21.48-26.76 47.76z" /></svg>
        <svg viewBox="0 0 128 128"><path fill="#20beff" d="M96 118.664c-.109.433-.542.65-1.298.65H80.245c-.87 0-1.621-.379-2.274-1.138L54.1 87.807l-6.658 6.334v23.552c0 1.084-.543 1.625-1.625 1.625H34.611c-1.084 0-1.625-.541-1.625-1.625V10.343z" /></svg>
        <svg viewBox="0 0 128 128"><path fill="#1FA6CA" d="M.2 68.6V13.4L48 41v18.4L16.1 41v36.8L.2 68.6z" /><path fill="#1C7FB6" d="M48 41l47.9-27.6v55.3L64 87l-16-9.2 32-18.4V41L48 59.4V41z" /></svg>
        <svg viewBox="0 0 128 128"><path fill="#2684ff" d="M19.492 86.227a249.047 249.047 0 00-3.047 4.933c-.867 1.45-.433 3.336 1.016 4.207l19.863 12.188c1.45.87 3.332.433 4.203-1.016z" /><path fill="#0052cc" d="M108.508 37.773a249.047 249.047 0 003.047-4.933c.87-1.45.433-3.336-1.016-4.207L90.676 16.445z" /></svg>
        <svg viewBox="0 0 128 128"><path fill="#00AADA" d="M110.4 55.1c.8-5.9-3.6-10.5-6.4-12.7-3.1 3.6-3.6 13.2 1.3 17.2-2.8 2.4-8.5 4.7-14.5 4.7H18.6c-.6 6.2.5 11.9 3 16.8z" /></svg>
        <svg viewBox="0 0 128 128"><path fill="#000" d="M64 0C28.7 0 0 28.7 0 64s28.7 64 64 64c11.2 0 21.7-2.9 30.8-7.9L48.4 55.3v36.6h-6.8V41.8h6.8l50.5 75.8C116.4 106.2 128 86.5 128 64c0-35.3-28.7-64-64-64z" /></svg>
        <svg viewBox="0 0 128 128"><path fill="#FF4785" d="M107.346 2.012l-6.914.431.539 14.377c.028.795-.889 1.259-1.514.766l-4.63-3.65-5.485 4.162a.934.934 0 01-1.498-.784l.617-14.123L19.873 7.48a6.264 6.264 0 00-5.87 6.488l3.86 102.838z" /></svg>
        <svg viewBox="0 0 128 128"><path fill="#439934" d="M88.038 42.812c1.605 4.643 2.761 9.383 3.141 14.296.472 6.095.256 12.147-1.029 18.142z" /></svg>
        <svg viewBox="0 0 128 128"><path fill="#CB6699" d="M1.219 56.156c0 .703.207 1.167.323 1.618.756 2.933 2.381 5.45 4.309 7.746z" /></svg>
        <svg viewBox="0 0 128 128"><path fill="#2298bd" d="M13.227 56.074c-3.528 0-5.727 1.778-6.602 5.301 1.324-1.773 2.875-2.426 4.625-1.977 1 .25 1.727.977 2.523 1.801 1.301 1.324 2.801 2.852 6.079 2.852 3.523 0 5.722-1.778 6.597-5.301z" /></svg>
        <svg viewBox="0 0 128 128"><path fill="#764abc" d="M88.69 88.11c-9 18.4-24.76 30.78-45.61 34.85a39.73 39.73 0 01-9.77 1.14c-12 0-23-5-28.34-13.19z" /></svg>
      </div>
    </div>
  );
}

export default function Skills() {
  const [active, setActive] = useState(0);
  const [glassTrigger, setGlassTrigger] = useState({ index: -1, count: 0 });
  const [arrowTrigger, setArrowTrigger] = useState({ index: -1, count: 0 });
  const selectStage = (index: number) => {
    setActive(index);
    setGlassTrigger(c => ({ index, count: c.count + 1 }));
    setArrowTrigger(c => c.index === index ? c : { index, count: c.count + 1 });
  };
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const flow = useRef<HTMLDivElement>(null);
  const { eligible: flowAnimating } = usePlaybackEligibility(flow);
  const stage = STAGES[active];
  return <SkillsStyled>
    <div className="skills-heading-row">
      <Title title="Technical Expertise" intro="Technologies I have used in production and consulting work, grouped by where they fit in a data platform." />
      <div className="skills-ball" role="img" aria-label="Rotating sphere of technology logos"><SkillSphere /></div>
    </div>
    <SkillCategories section={coreExpertise} />
    <div className="pipeline">
      <h3 className="pipeline-heading">How I think about a data platform</h3>
      <div className="stage-tabs" role="tablist" aria-label="Data platform stages">
        {STAGES.map((item, index) => <button key={item.name} className={glassTrigger.index === index ? "stage-clicked" : undefined} ref={el => { tabs.current[index] = el; }} role="tab" id={`stage-${index}`} aria-selected={active === index} aria-controls="stage-panel" tabIndex={active === index ? 0 : -1} onClick={() => selectStage(index)} onKeyDown={e => {
          const next = e.key === "ArrowRight" ? (index + 1) % 4 : e.key === "ArrowLeft" ? (index + 3) % 4 : e.key === "Home" ? 0 : e.key === "End" ? 3 : undefined;
          if (next !== undefined) { e.preventDefault(); selectStage(next); tabs.current[next]?.focus(); }
        }}><span key={glassTrigger.index === index ? glassTrigger.count : 0} className="stage-sheen" aria-hidden="true" /><svg className="stage-image" viewBox="0 0 100 100" width="64" height="64" aria-hidden="true"><PipelineArtwork kind={item.artwork} /></svg><span className="stage-name">{item.name}</span><span key={`${index}-${arrowTrigger.index === index ? arrowTrigger.count : 0}`} className={`stage-arrow${arrowTrigger.index === index ? " is-moving" : ""}`} aria-hidden="true">{index === 3 ? "↗" : "→"}</span></button>)}
      </div>
      <div className="pipeline-flow" aria-hidden="true" ref={flow} data-animating={flowAnimating}>
        <div className="flow-track"><span className="flow-packet" /></div>
        {STAGES.map((item, index) => <span key={item.name} className={`flow-node${active === index ? " is-active" : ""}`} />)}
      </div>
      <div key={active} id="stage-panel" role="tabpanel" aria-labelledby={`stage-${active}`} className="stage-content" tabIndex={0}>
        <h4><StageReveal text={stage.title} animate={arrowTrigger.index !== -1} duration={650} /></h4>
        <div className="stage-description">
          <p><StageReveal text={stage.text} animate={arrowTrigger.index !== -1} /></p>
          <ul className="stage-tools" aria-label={`${stage.name} technologies`}>
            {stage.tools.split(" · ").map((tool, index) => <li key={tool}><StageReveal text={tool} animate={arrowTrigger.index !== -1} duration={Math.max(260, tool.length * 40)} delay={index * 180 + 40} /></li>)}
          </ul>
        </div>
      </div>
    </div>
    <details className="skill-groups">
      <summary>{additionalTechnologies.heading}<span aria-hidden="true" className="expand">+</span></summary>
      <SkillCategories section={additionalTechnologies} compact />
    </details>
  </SkillsStyled>;
}

function SkillCategories({ section, compact = false }: { section: SkillSection; compact?: boolean }) {
  const headingId = `skills-${section.heading.toLowerCase().replace(/\s+/g, "-")}`;
  return <section className={`categories${compact ? " is-compact" : ""}`} aria-labelledby={compact ? undefined : headingId} aria-label={compact ? section.heading : undefined}>
    {!compact && <h3 id={headingId} className="categories-heading">{section.heading}</h3>}
    {section.categories.map(category => <div className="skill-category" key={category.label}>
      <h4>{category.label}</h4>
      <ul className="skill-links" aria-label={category.label}>{category.items.map(item => <li key={item.label}><ExternalLink href={item.url}>{item.label}</ExternalLink></li>)}</ul>
    </div>)}
  </section>;
}

const SkillsStyled = styled.div`
  .skills-heading-row { display: flex; align-items: center; justify-content: flex-start; gap: 28px; }
  .skills-heading-row > .reveal { flex: 0 1 auto; min-width: 0; }
  .skills-ball { width: 150px; max-width: 100%; flex: 0 0 150px; }
  .skills-ball #mainSphereContainer { width: 100%; }
  .skills-ball #myCanvas { width: 100%; height: auto; aspect-ratio: 1; }
  @media(max-width: 480px) { .skills-heading-row { gap: 16px; } .skills-ball { width: 110px; flex-basis: 110px; } }
  .pipeline { margin-top: 32px; padding: clamp(20px, 3vw, 40px); background: linear-gradient(145deg, rgba(var(--primary-color-rgb), .07), transparent 60%), var(--background-dark-grey); border: 1px solid var(--glass-border); border-radius: 24px; }
  .stage-tabs { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
  .stage-tabs button { position: relative; isolation: isolate; overflow: hidden; display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 12px 8px; background: linear-gradient(145deg, rgba(var(--primary-color-rgb), .14), rgba(var(--primary-color-rgb), .04)); color: var(--white-color); border: 1px solid rgba(var(--primary-color-rgb), .18); border-radius: 20px; padding: 20px; font: inherit; font-size: clamp(20px, 2.1vw, 29px); cursor: pointer; text-align: left; box-shadow: inset 0 1px 0 rgba(225, 244, 255, .12); backdrop-filter: blur(12px); transition: transform .25s, box-shadow .25s, border-color .25s; }
  .stage-tabs button[aria-selected="true"] { background: linear-gradient(135deg, rgba(155, 216, 255, .4), rgba(66, 143, 250, .3) 48%, rgba(30, 81, 157, .25)); color: #deefff; border-color: rgba(145, 210, 255, .7); box-shadow: inset 0 1px 0 rgba(235, 250, 255, .6), inset 0 -1px 0 rgba(121, 190, 255, .2), 0 8px 24px rgba(38, 125, 246, .23); transform: translateY(-2px); }
  .light-theme & .stage-tabs button[aria-selected="true"] { background: linear-gradient(135deg, rgba(244, 253, 255, .96), rgba(177, 220, 255, .7) 55%, rgba(128, 185, 251, .55)); color: #123c66; border-color: rgba(67, 139, 225, .5); box-shadow: inset 0 1px 0 #fff, 0 8px 24px rgba(38, 125, 246, .16); }
  .stage-sheen { position: absolute; inset: -40% auto -40% 0; width: 40%; z-index: -1; pointer-events: none; opacity: 0; background: linear-gradient(90deg, transparent, rgba(227, 248, 255, .4), transparent); transform: translateX(-170%) skewX(-20deg); }
  .stage-clicked .stage-sheen { animation: stage-glass-sweep .75s ease-out 1; }
  @keyframes stage-glass-sweep { 0% { transform: translateX(-170%) skewX(-20deg); opacity: 0; } 25% { opacity: 1; } 100% { transform: translateX(400%) skewX(-20deg); opacity: 0; } }
  @media(prefers-reduced-motion: reduce) { .stage-clicked .stage-sheen { animation: none; } }
  .stage-tabs button span { color: inherit; }
  .stage-image { display: block; grid-column: 1 / -1; width: 64px; height: 64px; object-fit: contain; }
  .stage-name { min-width: 0; } .stage-arrow { display: inline-block; font-size: 26px; }
  .stage-arrow.is-moving { animation: stage-arrow-flow .6s ease-in-out 1 forwards; }
  .stage-tabs button:last-child .stage-arrow { --arrow-rise: -8px; }
  @keyframes stage-arrow-flow { 0% { transform: translate(0, 0); opacity: 1; } 40% { transform: translate(8px, var(--arrow-rise, 0px)); opacity: 1; } 100% { transform: translate(20px, var(--arrow-rise, 0px)); opacity: 0; } }
  @media(prefers-reduced-motion: reduce) { .stage-arrow.is-moving { animation: none; opacity: 0; } }
  .stage-tabs button:hover { transform: translateY(-4px); border-color: rgba(var(--primary-color-rgb), .6); }
  .stage-tabs button:active { transform: translateY(-1px) scale(.985); }
  .pipeline-flow { position: relative; display: flex; align-items: center; justify-content: space-around; height: 28px; margin: 18px 0 0; }
  .flow-track { position: absolute; left: 12.5%; right: 12.5%; top: 12px; height: 4px; overflow: hidden; border-radius: 100px; background: var(--background-light-color-2); }
  .flow-packet { position: absolute; inset: 0 auto 0 0; width: 18%; border-radius: inherit; background: var(--gradient-primary); animation: pipeline-stream 3.6s linear infinite; }
  .pipeline-flow[data-animating="false"] .flow-packet { animation-play-state: paused; }
  .flow-node { position: relative; z-index: 1; width: 10px; height: 10px; border-radius: 50%; background: var(--primary-color); }
  .flow-node.is-active { outline: 5px solid var(--background-light-color-2); }
  @keyframes pipeline-stream { from { transform: translateX(-110%); } to { transform: translateX(660%); } }
  @media(prefers-reduced-motion: reduce) { .flow-packet { animation: none; left: 40%; } .stage-tabs button { transition: none; } }
  .stage-content { position: relative; isolation: isolate; overflow: hidden; display: grid; grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr); align-items: start; gap: 32px; margin-top: 18px; padding: 28px; border-radius: 16px; border: 1px solid rgba(var(--primary-color-rgb), .16); border-left: 3px solid var(--primary-color); background: linear-gradient(135deg, rgba(var(--primary-color-rgb), .06), transparent 70%), var(--background-dark-color); min-height: 180px; }
  .stage-content::before { content: ""; position: absolute; z-index: -1; inset: -25%; border-radius: inherit; pointer-events: none; background: radial-gradient(ellipse at 20% 50%, rgba(var(--primary-color-rgb), .1), transparent 60%); }
  .stage-reveal { display: block; color: inherit; }
  .stage-reveal[data-animate] { animation: stage-reveal var(--reveal-duration) steps(24, end) var(--reveal-delay) both; }
  @keyframes stage-reveal { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
  @media(prefers-reduced-motion: reduce) { .stage-reveal[data-animate] { animation: none; } }
  .stage-content h4 { color: var(--white-color); font-size: clamp(24px, 2.5vw, 34px); letter-spacing: -.04em; line-height: 1.2; font-weight: 500; }
  .stage-description { min-width: 0; } .stage-content p { font-size: 16px; line-height: 1.7; max-width: 60ch; }
  .stage-tools { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 22px; padding: 0; list-style: none; }
  .stage-tools li { display: flex; align-items: center; justify-content: center; min-height: 44px; padding: 10px 16px; border: 1px solid rgba(var(--primary-color-rgb), .25); border-radius: 10px; background: var(--background-light-color-2); color: var(--white-color); font-size: 15px; font-weight: 600; line-height: 1.4; }
  .pipeline-heading { color: var(--white-color); font-size: 1.15rem; font-weight: 700; margin-bottom: 20px; }
  .skill-groups { margin-top: 32px; border-radius: 16px; }
  .skill-groups > summary { ${liquidGlassSurface} border-radius: 16px; transition: border-color .25s, box-shadow .25s; }
  .skill-groups > summary:hover, .skill-groups > summary:focus-visible, .skill-groups[open] > summary { ${liquidGlassSelected} }
  summary { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 44px; padding: 20px 24px; cursor: pointer; color: var(--white-color); font-size: 18px; font-weight: 700; list-style: none; }
  summary::-webkit-details-marker { display: none; }
  .expand { color: inherit; font-size: 26px; } .skill-groups[open] .expand { transform: rotate(45deg); }
  .skill-groups[open] > summary { margin-bottom: 16px; }
  .categories { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr)); gap: 16px; margin-top: 28px; }
  .categories.is-compact { margin-top: 0; }
  .categories-heading { grid-column: 1 / -1; color: var(--white-color); font-size: 1.15rem; font-weight: 700; }
  .skill-category { min-width: 0; padding: 20px; border: 1px solid var(--border-color); border-radius: 14px; background: var(--surface-color); }
  .categories h4 { color: var(--primary-color); margin-bottom: 12px; font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; }
  .skill-links { display: flex; flex-wrap: wrap; gap: 8px; }
  .skill-links a { display: inline-flex; align-items: center; min-height: 44px; padding: 8px 14px; border: 1px solid var(--border-color); border-radius: 100px; color: var(--white-color); font-size: 15px; transition: color .2s, border-color .2s, background-color .2s; }
  .is-compact .skill-links a { color: var(--font-light-color); font-size: 14px; }
  .skill-links a:hover, .skill-links a:focus-visible { color: var(--primary-color); border-color: var(--primary-color); background: var(--background-light-color-2); }
  @media(prefers-reduced-motion: reduce) { .skill-groups > summary { transition: none; } }
  @media(max-width: 800px) { .stage-tabs { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @media(max-width: 650px) {
    .stage-tabs { grid-template-columns: 1fr 1fr; gap: 8px; }
    .stage-tabs button { padding: 16px 14px; font-size: 20px; }
    .stage-image { width: 52px; height: 52px; } .stage-arrow { font-size: 22px; }
    .stage-content { grid-template-columns: 1fr; gap: 18px; min-height: 0; padding: 22px 18px; }
    .stage-tools { gap: 8px; margin-top: 18px; } .stage-tools li { padding: 10px 14px; }
    .skill-groups { margin-top: 24px; }
    summary { padding: 18px 20px; font-size: 17px; } .categories { gap: 12px; } .skill-category { padding: 18px; }
  }
  @media(max-width: 400px) {
    .stage-tabs button { grid-template-columns: minmax(0, 1fr); }
    .stage-image { grid-area: 1 / 1; } .stage-arrow { grid-area: 1 / 1; justify-self: end; } .stage-name { grid-area: 2 / 1; }
  }
`;
