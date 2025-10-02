function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let cookie of cookies) {
            cookie = cookie.trim();
            if (cookie.startsWith(name + '=')) {
                cookieValue = decodeURIComponent(cookie.slice(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}
/***************fetch API*****************************/
async function sendRequest(url, method, data = null) {
    try {
        let options = {
            method: method,
            headers: {
                'X-CSRFToken': getCookie('csrftoken')
            }
        };
        if (data instanceof HTMLFormElement) {
            options.body = new FormData(data);
        } else if (data) {
            options.body = data;
        }
        const response = await fetch(url, options);
        const result = await response.json();
        return result;
    } catch (error) {
        console.error("Error:", error);
        return null;
    }
}
//returned messages//
function showMessage(message, type = 'success', elementId) {
    const msgBox = document.getElementById(elementId);
    if (!msgBox)
        return;

    if (typeof message === 'object' && message !== null) {
        message = Object.values(message).join('\n');
    }
    msgBox.textContent = message;
    msgBox.className = `alert alert-${type} mt-2`;
    msgBox.classList.remove('d-none');

    setTimeout(() => {
        msgBox.classList.add('d-none');
    }, 4000);

}
/****************************************************/
document.addEventListener('DOMContentLoaded', () => {
    /*****************contact**********************/
    const initContactInfoForm = () => {
        const form = document.getElementById('contact-Company');
        if (!form) return;

        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            const formData = new FormData(form);

            const response = await sendRequest('contactInfo/', 'POST', formData)
            if (response?.status === true) {
                showMessage(response.message, "success", "contact-messages");
                updateContactInfo(response.data || {});
            }
            else {
                showMessage(response.message, "danger", "contact-messages");
            }
        });
    };
    const updateContactInfo = (data) => {
        document.getElementById('footer-address').textContent = data.address || '';
        document.getElementById('footer-phone1').textContent = data.phone1 || '';
        document.getElementById('footer-phone1').href = `tel:${data.phone1 || ''}`;
        document.getElementById('footer-phone2').textContent = data.phone2 || '';
        document.getElementById('footer-phone2').href = `tel:${data.phone2 || ''}`;
        document.getElementById('footer-email').textContent = data.email || '';
        document.getElementById('footer-email').href = `mailto:${data.email || ''}`;

        document.getElementById('whatsappIcone1').href = data.whatsapp || '#';
        document.getElementById('whatsappIcone2').href = data.whatsapp || '#';
        document.getElementById('facebookIcone').href = data.facebook || '#';
        document.getElementById('instagramIcone').href = data.instagram || '#';
        document.getElementById('linkedinIcone').href = data.linkedin || '#';
    };
    /****************************************************/
    ///////admin/////
    const form = document.getElementById('admin-form');
    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        const response = await sendRequest('addAdmin/', 'POST', form);
        if (response?.status === true) {
            showMessage(response.message, "success", "admin-messages");
            adminTable(response.admin);
            bindAdminButtons();
            form.reset();
        }
        else if (response?.errors) {
            showMessage(response.errors, "danger", "admin-messages");
        } else {
            showMessage(response.message, "danger", "admin-messages");

        }
    });
    ////////
    const adminTable = (admin, isEdit = false) => {
        const tableBody = document.getElementById('admin-table-body');
        const adminRow = document.getElementById(`admin-${admin.id}`);
        const rowHtml = `
                <td>${admin.id}</td>
                <td>${admin.username}</td>
                <td>${admin.email}</td>
                <td class="actions d-flex gap-3 justify-content-center">
                     <button class="btn btn-sm btn-primary edit-btn" data-id="${admin.id}"
                     title="Edit">
                     ✏️
                    </button>
                    <button class="btn btn-sm btn-danger delete-btn " data-id="${admin.id}"
                    title="Delete">
                    🗑️
                    </button>
                </td>
        `;
        if (isEdit && adminRow) {
            adminRow.innerHTML = rowHtml;
        } else {
            tableBody.innerHTML += `<tr id="admin-${admin.id}">${rowHtml}</td>`;
        }

    };
    const bindAdminButtons = () => {
        const deletebuttons = document.querySelectorAll('.admin-table .delete-btn');
        const editbuttons = document.querySelectorAll('.admin-table .edit-btn');
        deletebuttons.forEach(btn => {
            btn.removeEventListener('click', deleteAdmin);
            btn.addEventListener('click', deleteAdmin);
        });
        editbuttons.forEach(btn => {
            btn.removeEventListener('click', editAdmin);
            btn.addEventListener('click', editAdmin);
        });
    };
    const deleteAdmin = async function () {
        const adminId = this.getAttribute('data-id');
        if (!confirm('Are you sure you want to delete this Admin?')) return;

        const response = await sendRequest(`deleteAdmin/${adminId}/`, 'POST', null);

        if (response?.status === true) {
            showMessage(response.message, "success", "admin-messages");
            document.getElementById(`admin-${adminId}`).remove();
        }
        else if (response?.errors) {
            showMessage(response.errors, "danger", "admin-messages");
        } else {
            showMessage(response.message, "danger", "admin-messages");
        }
    };
    const editAdmin = function () {
        openAdminModel(this.getAttribute('data-id'));
    }
    const openAdminModel = async (adminId) => {
        const model = new bootstrap.Modal(document.getElementById('editAdminModal'));
        model.show();
        const response = await sendRequest(`getAdmin/${adminId}/`, 'GET');
        //console.log(response);

        if (response?.status === true) {
            populateAdminModel(response.admin);
            showMessage(response.message, "success", "admin-messages");
        } else {
            showMessage(response.message, "danger", "admin-messages");
        }
    };
    const populateAdminModel = (admin) => {
        document.getElementById('edit-admin-id').value = admin.id;
        document.getElementById('edit-username').value = admin.username;
        document.getElementById('edit-email').value = admin.email;
    };
    const initEditAdminForm = () => {
        const adminEditForm = document.getElementById('edit-admin-form');
        if (!adminEditForm) { return; }
        adminEditForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            const adminId = document.getElementById('edit-admin-id').value;
            const formData = new FormData(adminEditForm);
            const response = await sendRequest(`updateAdmin/${adminId}/`, 'POST', formData);
            if (response?.status === true) {
                adminTable(response.admin, true);
                bindAdminButtons();
                showMessage(response.message, "success", "admin-messages");
            } else {
                showMessage(response.message, "danger", "admin-messages");
            }
        });
    };
    ///////////Projects///////////
    const pForm = document.getElementById('project-form');
    pForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const response = await sendRequest('/projects/addProject/', 'POST', pForm);
        if (response?.status === true) {
            projectTable(response);
            showMessage(response.message, "success", "projects-messages");
            bindProjectButtons();
            pForm.reset();
        }
        else if (response?.errors) {
            showMessage(response.errors, "danger", "projects-messages");
        } else {
            showMessage(response.message, "danger", "projects-messages");

        }
    });
    const bindProjectButtons = () => {
        const deletebuttons = document.querySelectorAll('.project-table .delete-btn');
        const editbuttons = document.querySelectorAll('.project-table .edit-btn');
        deletebuttons.forEach(btn => {
            btn.removeEventListener('click', deleteProject);
            btn.addEventListener('click', deleteProject);
        });
        editbuttons.forEach(btn => {
            btn.removeEventListener('click', getProjectData);
            btn.addEventListener('click', getProjectData);
        });
    };
    const projectTable = (project, isEdit = false) => {
        const tableBody = document.getElementById('project-table-body');
        const projectRow = document.getElementById(`project-${project.id}`);
        const rowHtml = `
                                 <td>${project.id}</td>
                                <td>${project.name}</td>
                                <td>${project.category}</td>
                                <td class="actions d-flex gap-3 justify-content-center">
                                    <button class="btn btn-sm btn-primary edit-btn" data-id="${project.id}" title="Edit">
                                        ✏️
                                    </button>
                                    <button class="btn btn-sm btn-danger delete-btn" data-id="${project.id}"
                                        title="Delete">
                                        🗑️
                                    </button>
                                </td>
        `;
        if (isEdit && projectRow) {
            projectRow.innerHTML = rowHtml;

        } else {
            tableBody.innerHTML += `<tr id="project-${project.id}">${rowHtml}</tr>`;
        }
    };
    const deleteProject = async function () {
        const projectId = this.getAttribute('data-id');
        if (!confirm('Are you sure you want to delete this Project?')) return;
        const response = await sendRequest(`/projects/deleteProject/${projectId}/`, 'POST', null);
        if (response?.status === true) {
            showMessage(response.message, "success", "projects-messages");
            document.getElementById(`project-${projectId}`).remove();
        }
        else if (response?.errors) {
            showMessage(response.errors, "danger", "projects-messages");
        } else {
            showMessage(response.message, "danger", "projects-messages");
        }
    };
    const getProjectData = function () {
        openProjectModel(this.getAttribute('data-id'));
    };
    const openProjectModel = async (projectId) => {
        const model = new bootstrap.Modal(document.getElementById('editProjectModal'));
        model.show();
        const response = await sendRequest(`/projects/getProjects/${projectId}/`, 'GET');
        if (response?.status === true) {
            populateProjectModel(response.project);
            showMessage(response.message || "Project loaded successfully", "success", "projectsModel-messages");
        } else {
            showMessage(response.message || "Failed to load project", "danger", "projectsModel-messages");
        }
    };
    const populateProjectModel = (project) => {
        document.getElementById('edit-project-modal-id').value = project.id;
        document.getElementById('edit-project-modal-name').value = project.name;
        document.getElementById('edit-project-modal-description').value = project.description;
        document.getElementById('edit-project-modal-category').value = project.category;
        document.getElementById('edit-project-modal-location').value = project.location;

        const imagesContainer = document.getElementById('edit-project-modal-images');
        imagesContainer.innerHTML = '';

        let deletedImagesInput = document.getElementById('deleted-images-input');
        if (!deletedImagesInput) {
            deletedImagesInput = document.createElement('input');
            deletedImagesInput.type = 'hidden';
            deletedImagesInput.id = 'deleted-images-input';
            deletedImagesInput.name = 'deletedImages';
            imagesContainer.appendChild(deletedImagesInput);
        } else {
            deletedImagesInput.value = '';
        }

        project.images.forEach(image => {
            const wrapper = document.createElement('div');
            wrapper.classList.add('image-wrapper');
            wrapper.innerHTML = `
            <img src="${image.url}" class="img-thumbnail project-image">
            <button class="delete-image-btn" data-id="${image.id}">✖</button>
        `;
            imagesContainer.appendChild(wrapper);
        });
        bindImageDeleteButtons();
    };
    let deletedImages = [];
    const bindImageDeleteButtons = () => {
        document.querySelectorAll('.delete-image-btn').forEach(btn => {
            btn.removeEventListener('click', handleImageDelete);
            btn.addEventListener('click', handleImageDelete);
        });
    };

    const handleImageDelete = function () {
        const imgId = this.getAttribute('data-id');
        if (imgId && !deletedImages.includes(imgId)) {
            deletedImages.push(imgId);
            document.getElementById('deleted-images-input').value = JSON.stringify(deletedImages);
        }
        this.parentElement.remove();
    };
    const initEditProjectForm = () => {
        const form = document.getElementById('edit-project-form');
        if (!form) return;

        form.addEventListener('submit', async (event) => {
            event.preventDefault();

            const projectId = document.getElementById('edit-project-modal-id').value;
            const formData = new FormData(form);
            formData.append('deleted_images', JSON.stringify(deletedImages));

            const response = await sendRequest(`/projects/updateProject/${projectId}/`, 'POST', formData);

            if (response?.status === true) {
                projectTable(response.project, true);
                bindProjectButtons();
                showMessage(response.message, "success", "projectsModel-messages");
            } else {
                showMessage(response.message, "danger", "projectsModel-messages");
            }
        });
    };
    initContactInfoForm();
    initEditProjectForm();
    bindProjectButtons();
    bindAdminButtons();
    initEditAdminForm();
});