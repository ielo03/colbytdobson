import {metadata} from "../portfolio/render.mjs";

const get = (req, res) => {
    res.render("servereceiveHome", {
        layout: "tracker",
        page: "Home",
        home: true,
        metadata: metadata("/servereceive"),
        title: "Serve Receive Tracker",
        loginRequired: "true"
    });
};

export default {
    get
};