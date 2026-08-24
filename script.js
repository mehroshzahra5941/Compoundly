document.addEventListener("DOMContentLoaded", () => {

    const loader = document.getElementById("loader");
    const page = document.getElementById("page");

   

    setTimeout(() => {

        loader.classList.add("hide");
        page.classList.add("show");

    }, 1900);




    document.querySelectorAll('a[href^="#"]').forEach(link => {

        link.addEventListener("click", function (event) {

            const targetId = this.getAttribute("href");

            if (targetId === "#") return;

            const target = document.querySelector(targetId);

            if (target) {

                event.preventDefault();

                target.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });

            }

        });

    });

});