import { createRouter, createWebHistory } from "vue-router";
import LayoutPadrao from "@/layouts/LayoutPadrao.vue";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/",
      component: LayoutPadrao,
      children: [{ path: "", name: "inicio", component: () => import("@/views/HomeView.vue") }],
    },
    { path: "/:resto(.*)*", component: () => import("@/views/NaoEncontradoView.vue") },
  ],
});
