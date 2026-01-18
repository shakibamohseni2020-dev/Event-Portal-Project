const API_URL = 'http://localhost:3000/api/events';//base URL for event API endpoint
//reference for easy access 
const modalElements = {
    create: document.getElementById('createModal'),
    edit: document.getElementById('editModal'),
};
//DOM elements 
const createForm = document.getElementById('createForm');
const editForm = document.getElementById('editForm');
const eventsCardGrid = document.getElementById('eventsCardGrid');
const loadingMessage = document.getElementById('loadingMessage');
const toastContainer = document.getElementById('toastContainer');


//function showing temporary notif msg to the user
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.addEventListener('transitionend', () => toast.remove());
    }, 4000);
}
//function to close specified modal
window.closeModal = function (type) {
    const modal = modalElements[type];
    if (!modal) return;
    modal.classList.add('hidden');
    if (type === 'create') createForm.reset();
};
//handel api(GET, POST, PUT, DELETE)
async function makeApiCall(endpoint, method = 'GET', body = null) {
    const config = { method };
    if (body && (method === 'POST' || method === 'PUT')) config.body = body;

    const res = await fetch(endpoint, config);
    if (res.status === 204) return { message: 'success' };

    let data;
    try {
        data = await res.json();
    } catch (e) {
        if (!res.ok) throw new Error(`${method} failed: ${res.status} ${res.statusText}`);
        return {};
    }

    if (!res.ok) throw new Error(data.message || `${method} failed: ${res.status} ${res.statusText}`);
    return data;
}
//function for loading data for edit
window.openModal = async function (type, eventId = null) {
    Object.values(modalElements).forEach((m) => m.classList.add('hidden'));
    const modal = modalElements[type];
    if (!modal) return;
    modal.classList.remove('hidden');

    if (type === 'create') {
        createForm.reset();
        return;
    }

    if (type === 'edit' && eventId) {
        try {
            const event = await makeApiCall(`${API_URL}/${eventId}`, 'GET');
            document.getElementById('editEventIdDisplay').textContent = `(ID: ${event.id})`;
            document.getElementById('edit_id').value = event.id;
            document.getElementById('edit_name').value = event.name;
            document.getElementById('edit_date').value = event.date.split('T')[0];
            document.getElementById('edit_time').value = event.time.substring(0, 5);
            document.getElementById('edit_location').value = event.location;
            document.getElementById('edit_description').value = event.description || '';
            document.getElementById('edit_attendee_emails').value = event.attendee_emails || '';
            const imagePreview = document.getElementById('currentImagePreview');
            if (event.image_path) {
                imagePreview.src = event.image_path;
                imagePreview.classList.remove('hidden');
            } else {
                imagePreview.classList.add('hidden');
            }
        } catch (error) {
            showToast(`Failed to load event data: ${error.message}`, 'error');
            closeModal('edit');
        }
    }
};
//function to generate the html for single event
function renderEventCard(event) {
    const card = document.createElement('div');
    card.id = `eventCard_${event.id}`;
    card.className = 'event-card';
    const imagePath = event.image_path ? event.image_path : 'https://via.placeholder.com/400x200?text=No+Image';
    const hasImage = !!event.image_path;
    card.innerHTML = `
        <div class="card-image-container" style="height: ${hasImage ? '12rem' : '8rem'};">
            <img src="${imagePath}" alt="${event.name} image" onerror="this.onerror=null;this.src='placeholder.jpg';this.className='card-image';" class="card-image">
        </div>
        <div class="card-content">
            <h3 class="card-title">${event.name}</h3>
            <div class="card-info"><span>${event.date.split('T')[0]} at ${event.time.substring(0, 5)}</span></div>
            <div class="card-info"><span>${event.location}</span></div>
            <p class="card-description">${(event.description || 'No description provided.').substring(0, 100)}...</p>
            <div class="card-actions">
                <button onclick="openModal('edit', ${event.id})" class="button btn-edit">Edit</button>
                <button onclick="deleteEvent(${event.id})" class="button btn-delete">Delete</button>
            </div>
        </div>
    `;
    return card;
}
//function to fetch all events from api and display
async function fetchEvents() {
    loadingMessage.textContent = 'Loading events...';
    eventsCardGrid.innerHTML = '';
    try {
        const events = await makeApiCall(API_URL, 'GET');
        if (!events || events.length === 0) {
            loadingMessage.textContent = 'No events found. Create one!';
        } else {
            events.forEach((event) => eventsCardGrid.appendChild(renderEventCard(event)));
            loadingMessage.textContent = '';
        }
    } catch (error) {
        loadingMessage.textContent = 'Failed to load events.';
        showToast(`Error fetching events: ${error.message}`, 'error');
    }
}
//event listenier for creating new event
createForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(createForm);
    try {
        await makeApiCall(API_URL, 'POST', formData);
        showToast('Event created successfully!');
        closeModal('create');
        fetchEvents();
        pollNotifications();
        setTimeout(pollNotifications, 1000);
        setTimeout(pollNotifications, 3000);
    } catch (error) {
        showToast(`Failed to create event: ${error.message}`, 'error');
    }
});
//event listener fo updating existing event
editForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const eventId = document.getElementById('edit_id').value;
    const formData = new FormData(editForm);
    try {
        await makeApiCall(`${API_URL}/${eventId}`, 'PUT', formData);
        showToast(`Event ID${eventId} updated successfully!`);
        closeModal('edit');
        fetchEvents();
        pollNotifications();
        setTimeout(pollNotifications, 1000);
        setTimeout(pollNotifications, 3000);
    } catch (error) {
        showToast(`Failed to update event: ${error.message}`, 'error');
    }
});
//function for deleting an event after confirming
window.deleteEvent = async function (eventId) {
    if (!confirm(`Are you sure you want to delete event ID${eventId}? This action cannot be undone.`)) return;
    try {
        await makeApiCall(`${API_URL}/${eventId}`, 'DELETE');
        showToast(`Event ID${eventId} deleted successfully!`);
        fetchEvents();
        pollNotifications();
        setTimeout(pollNotifications, 1000);
        setTimeout(pollNotifications, 3000);
    } catch (error) {
        showToast(`Failed to delete event: ${error.message}`, 'error');
    }
};

// popups for email sent/failed
async function pollNotifications() {
    try {
        const notifications = await makeApiCall('/api/notifications', 'GET');
        if (Array.isArray(notifications) && notifications.length > 0) {
            notifications.forEach(n => {
                showToast(n.message, n.type === 'info' ? 'info' : (n.type === 'error' ? 'error' : 'success'));
            });
        }
    } catch (err) {
        console.error('Failed to poll notifications', err);
    }
}

window.onload = () => {
    fetchEvents();
    pollNotifications();
    setInterval(pollNotifications, 5000);
};