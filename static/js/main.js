// Main JavaScript for SchoolMS

document.addEventListener('DOMContentLoaded', function() {
    // Highlight doc ID in URL
    const urlParams = new URLSearchParams(window.location.search);
    const docId = urlParams.get('doc_id');
    
    if (docId) {
        const docIdElements = document.querySelectorAll('code');
        docIdElements.forEach(el => {
            if (el.textContent.includes(docId)) {
                el.style.backgroundColor = '#fef3c7';
                el.style.padding = '4px 8px';
                el.style.borderRadius = '4px';
            }
        });
    }

    // Add confirmation dialogs
    const deleteButtons = document.querySelectorAll('.btn-danger');
    deleteButtons.forEach(btn => {
        if (btn.getAttribute('onclick') && btn.getAttribute('onclick').includes('confirm')) {
            btn.addEventListener('click', function(e) {
                if (!confirm('Are you sure? This action cannot be undone.')) {
                    e.preventDefault();
                }
            });
        }
    });

    // Add active state to navigation links
    const currentPath = window.location.pathname;
    document.querySelectorAll('.nav-menu a').forEach(link => {
        if (link.getAttribute('href') === currentPath) {
            link.style.color = 'var(--primary-color)';
            link.style.fontWeight = '700';
        }
    });

    // Table filtering
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('keyup', function() {
            filterTable();
        });
    }

    const filterSelects = document.querySelectorAll('[id$="Filter"]');
    filterSelects.forEach(select => {
        select.addEventListener('change', function() {
            filterTable();
        });
    });
});

function filterTable() {
    const searchText = (document.getElementById('searchInput') || {}).value?.toLowerCase() || '';
    const filterType = (document.getElementById('typeFilter') || {}).value || '';
    const filterRole = (document.getElementById('roleFilter') || {}).value || '';
    
    const rows = document.querySelectorAll('.doc-row, .user-row');

    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        const type = row.getAttribute('data-type');
        const role = row.getAttribute('data-role');
        
        const matchesSearch = text.includes(searchText);
        const matchesType = !filterType || type === filterType;
        const matchesRole = !filterRole || role === filterRole;
        
        row.style.display = (matchesSearch && matchesType && matchesRole) ? '' : 'none';
    });
}

// IDOR Demo Helper
function changeDocId() {
    const newId = prompt('Enter document ID to access:', '');
    if (newId && !isNaN(newId)) {
        window.location.href = '?doc_id=' + newId;
    }
}

// Copy to clipboard helper
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        alert('Copied to clipboard!');
    }).catch(err => {
        console.error('Failed to copy:', err);
    });
}

// Form validation
function validateForm(formId) {
    const form = document.getElementById(formId);
    if (!form) return true;

    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;

    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            field.style.borderColor = '#ef4444';
            isValid = false;
        } else {
            field.style.borderColor = '#d1d5db';
        }
    });

    return isValid;
}
