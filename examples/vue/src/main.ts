import { createApp } from "vue";
import { ScrollPresentation } from "vue-scroll-presentation";
import "vue-scroll-presentation/styles.css";
import "../../vanilla/styles.css";
import App from "./App.vue";

createApp(App).use(ScrollPresentation).mount("#app");
