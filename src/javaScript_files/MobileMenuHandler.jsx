import { useEffect } from "react";

export const MobileMenuHandler = () => {
    useEffect(() => {
        const hamburger = document.querySelector(".hamburger");
        const contactParent = document.querySelector(".contact-parent");
        const closeIcon = document.querySelector(".contactm i.fa-x");
        const links = document.querySelectorAll(".contactm a");

        if (!hamburger || !contactParent || !closeIcon) return;

        const openMenu = () => {
            contactParent.classList.add("open");
            hamburger.classList.add("is-hidden");   // hide hamburger
        };

        const closeMenu = () => {
            contactParent.classList.remove("open");
            hamburger.classList.remove("is-hidden"); // show hamburger again
        };

        const onKey = (e) => e.key === "Escape" && closeMenu();

        hamburger.addEventListener("click", openMenu);
        closeIcon.addEventListener("click", closeMenu);
        links.forEach((a) => a.addEventListener("click", closeMenu));
        document.addEventListener("keydown", onKey);

        return () => {
            hamburger.removeEventListener("click", openMenu);
            closeIcon.removeEventListener("click", closeMenu);
            links.forEach((a) => a.removeEventListener("click", closeMenu));
            document.removeEventListener("keydown", onKey);
            closeMenu(); // reset state on unmount / StrictMode re-run
        };
    }, []);

    return null;
};