// دالة sendRequest للتعامل مع الطلبات (GET و POST)
async function sendRequest(url, method, data = null) {
    try {
        let options = {
            method: method,
            headers: {}
        };

        // إذا كانت الطريقة POST أضف هيدر الـ CSRF و body
        if (method === 'POST') {
            options.headers['X-CSRFToken'] = getCookie('csrftoken');
            if (data instanceof HTMLFormElement) {
                options.body = new FormData(data);
            } else if (data) {
                options.body = data;
            }
        }

        const response = await fetch(url, options);

        // ترجع النتيجة كـ json
        const result = await response.json();
        return result;

    } catch (error) {
        console.error("Error:", error);
        return null;
    }
}

function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let cookie of cookies) {
            cookie = cookie.trim();
            if (cookie.startsWith(name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}


const projectCards = (data) => {
    const projectsContainer = document.getElementById('projects-container');
    projectsContainer.innerHTML = '';
    data.projects.forEach(project => {
        const projectHTML = `
          <div class="col-lg-4 col-md-6">
            <div class="property-item">
              <a href="/projects/projectDetail/${project.id}/" class="property-link">
                <div class="property-image-wrapper">
                  <img src="${project.image_url}" alt="${project.name}" class="img-fluid">
                  <div class="property-actions">
                    <button class="action-btn gallery-btn" data-toggle="tooltip" title="View Gallery">
                      <i class="bi bi-images"></i>
                      <span class="gallery-count">${project.images_count}</span>
                    </button>
                  </div>
                </div>
              </a>
              <div class="property-details">
                <a href="/projects/projectDetail/${project.id}/" class="property-link">
                  <div class="property-header">
                    <div class="property-type">${project.category}</div>
                  </div>
                  <h4 class="property-title">${project.name}</h4>
                  <p class="property-address">
                    <i class="bi bi-geo-alt"></i>
                    ${project.location}
                  </p>
                </a>
              </div>
            </div>
          </div>
        `;
        projectsContainer.insertAdjacentHTML('beforeend', projectHTML);
    });
};


document.addEventListener('DOMContentLoaded', () => {
    const searchBtn = document.getElementById('search-btn');
    searchBtn.addEventListener('click', async function (event) {
        event.preventDefault();
        const categorySelect = document.getElementById('category-select');
        const selectedCategory = categorySelect.value;

        try {
            const data = await sendRequest(`/projects/filterProjects/?category=${encodeURIComponent(selectedCategory)}`, 'GET');

            if (!data) {
                throw new Error('No data returned');
            }

            projectCards(data);
            document.getElementById('projects-count').textContent = `${data.projects.length} Properties Found`;


        } catch (error) {
            console.error('Error fetching filtered projects:', error);
            alert('There was an error fetching projects.');
        }
    });
});
