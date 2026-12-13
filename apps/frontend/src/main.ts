import { createApp } from "vue";
import { VueQueryPlugin } from "@tanstack/vue-query";
import { createPinia } from "pinia";

import App from "./app/App.vue";
import { queryClientConfig } from "./query-client";
import { router } from "./router";
import "./styles.css";

const app = createApp(App);

// Pinia must be installed before the router: the navigation guard reads the session store.
app.use(createPinia());
app.use(router);
app.use(VueQueryPlugin, { queryClientConfig });

app.mount("#root");
