
self.addEventListener("push", (event) => {
    let data = {
        title: "SyllabusAI",
        body: "You have a new study reminder!",
        url: "/dashboard"
    };

    if (event.data) {
        const message = event.data.text();

        try {
            data = { ...data, ...JSON.parse(message) };
        } catch {
            data.body = message;
        }
    }

    event.waitUntil(
        self.registration.showNotification(data.title, {
            body: data.body,
            icon: "/favicon.ico",
            badge: "/favicon.ico",
            data: {
                url: data.url || "/dashboard"
            }
        })
    );
});

self.addEventListener("notificationclick", (event) => {
    event.notification.close();

    event.waitUntil(
        clients.openWindow(
            event.notification.data.url || "/dashboard"
        )
    );
});
