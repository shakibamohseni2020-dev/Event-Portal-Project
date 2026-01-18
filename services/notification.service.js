const notifications = [];
exports.add = (notification) => {
    if (notifications.length >= 50) {
        notifications.shift(); 
    }
    notifications.push(notification);
    console.log(`[Notification Service] Added: ${notification.type} - ${notification.message}`);
};
exports.getAll = () => {
    const currentNotifications = [...notifications];
    notifications.length = 0;
    return currentNotifications;
};