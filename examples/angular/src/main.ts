import "@angular/compiler";
import { bootstrapApplication } from "@angular/platform-browser";
import { provideScrollPresentation } from "ng-scroll-presentation";
import "ng-scroll-presentation/styles.css";
import "../../vanilla/styles.css";
import { App } from "./app";

bootstrapApplication(App, { providers: [provideScrollPresentation()] }).catch(
  (error) => console.error(error),
);
