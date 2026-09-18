document.addEventListener("DOMContentLoaded", function () {
    // Handle Menu Download
    document.getElementById("downloadMenu").addEventListener("click", function () {
        window.location.href = "menu.pdf"; // Replace with the actual uploaded file URL
    });

    // Handle Special Orders Form Submission
    document.getElementById("specialOrderForm").addEventListener("submit", function (event) {
        event.preventDefault();
        document.getElementById("orderConfirmation").style.display = "block";
        setTimeout(() => {
            document.getElementById("orderConfirmation").style.display = "none";
        }, 3000);
    });
});
