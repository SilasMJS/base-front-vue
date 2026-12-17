import { createApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import { router } from "./router";
import "./style.css";

createApp(App).use(createPinia()).use(router).mount("#app");

// Quando houver login: use configurarCliente (src/api/client.ts) para informar
// de onde vem o token e o que fazer quando a API responder 401.
