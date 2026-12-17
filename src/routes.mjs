import {metadata, paths, renderHome, sitemap} from "./portfolio/render.mjs";
import express from "express";
import servereceiveHome from "./servereceive/servereceiveHome.mjs";
import authAPIHandler from "./auth/authAPIHandler.mjs";
import servereceiveTeam from "./servereceive/servereceiveTeam.mjs";
import servereceiveSession from "./servereceive/servereceiveSession.mjs";
import servereceiveStats from "./servereceive/servereceiveStats.mjs";
import servereceiveAPIHandler from "./servereceive/servereceiveAPIHandler.mjs";
import shortcuts from "./shortcuts.mjs";
import colbytdobsonResume from "./home/colbytdobsonResume.mjs";
import questionablecocktailsAPIHandler from "./questionablecocktails/questionablecocktailsAPIHandler.mjs";
import colbytdobsonUber from "./home/colbytdobsonUber.mjs";

const router = express.Router();

router.get("/", (req, res) => res.send(renderHome()));
router.get("/index.html", (req, res) => res.redirect(301, "/"));
router.get("/projects/:slug", (req, res, next) => {
    const path = "/projects/" + req.params.slug;
    if (!paths.includes(path)) return next();
    res.send(renderHome(path));
});
router.get("/sitemap.xml", (req, res) => res.type("application/xml").send(sitemap));
router.get("/resume", colbytdobsonResume.get);
router.get("/uber", colbytdobsonUber.get);
router.get("/sr", shortcuts.servereceive);
router.get("/sr/*path", shortcuts.servereceive);
router.get("/qc", shortcuts.questionablecocktails);
router.get("/qc/*path", shortcuts.questionablecocktails);
router.get("/r", shortcuts.myresume);
router.get("/servereceive", servereceiveHome.get);
router.get("/servereceive/:teamName/stats", servereceiveStats.get);
router.get("/servereceive/:teamName", servereceiveTeam.get);
router.get("/servereceive/:teamName/:sessionName", servereceiveSession.get);
router.get("/questionablecocktails", (req, res) => res.render("cocktails", {
    layout: false, metadata: metadata("/questionablecocktails")
}));
router.get("/questionablecocktails/about", (req, res) => res.render("questionablecocktailsAbout", {
    layout: "cocktails-about", metadata: metadata("/questionablecocktails/about")
}));
router.all("/api/auth/*path", authAPIHandler);
router.all("/api/servereceive/*path", servereceiveAPIHandler);
router.all("/api/questionablecocktails/*path", questionablecocktailsAPIHandler);

export default router;
