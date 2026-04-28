const resumeFileInput = document.getElementById("resumeFile");
const resultContainer = document.getElementById("result");
const filePreview = document.getElementById("filePreview");

let chartInstance;

if (resumeFileInput && filePreview) {
    resumeFileInput.addEventListener("change", async (event) => {
        const file = event.target.files[0];

        if (!file) {
            resetFilePreview();
            return;
        }

        const sizeInKb = Math.max(1, Math.round(file.size / 1024));
        const fileExtension = file.name.includes(".") ? file.name.split(".").pop().toUpperCase() : "FILE";
        let previewText = "A full analysis preview will appear here after upload.";

        if (file.type.startsWith("text/") || file.name.toLowerCase().endsWith(".txt")) {
            try {
                const content = await file.text();
                previewText = escapeHtml(content.slice(0, 320) || "The selected file is empty.");
            } catch (error) {
                previewText = "This file could not be read locally, but it can still be uploaded for analysis.";
            }
        }

        filePreview.className = "file-preview";
        filePreview.innerHTML = `
            <div class="preview-meta">
                <span class="preview-pill">${fileExtension}</span>
                <span>${escapeHtml(file.name)}</span>
                <span>${sizeInKb} KB</span>
            </div>
            <p class="preview-copy">${previewText}</p>
        `;
    });
}

window.loadAllResumes = async function () {
    const token = localStorage.getItem("token");
    if (!token) {
        alert("Please login first");
        window.location.href = "user-login.html";
        return;
    }

    try {
        const res = await fetch(buildApiUrl("/api/resume/all"), {
            headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();

        if (!res.ok) {
            resultContainer.innerHTML = `<div class="analysis-error">${escapeHtml(data.message || "Unable to load resume scores.")}</div>`;
            return;
        }

        resultContainer.innerHTML = `<div class="analysis-result"><h3>Resume Score Overview</h3><p>Loaded ${data.length} analyzed resume${data.length === 1 ? "" : "s"}.</p></div>`;
        renderComparisonChart(data);
    } catch (error) {
        resultContainer.innerHTML = '<div class="analysis-error">Error loading stored resume scores.</div>';
    }
};

async function uploadResume() {
    const token = localStorage.getItem("token");
    if (!token) {
        alert("Please login first");
        window.location.href = "user-login.html";
        return;
    }

    const fileInput = document.getElementById("resumeFile");
    if (!fileInput || fileInput.files.length === 0) {
        alert("Please select a resume file");
        return;
    }

    const button = document.querySelector("button[onclick='uploadResume()']");
    if (button) {
        button.innerHTML = '<div class="loading"></div> Analyzing...';
        button.disabled = true;
    }

    const formData = new FormData();
    formData.append("resume", fileInput.files[0]);

    try {
        const response = await fetch(buildApiUrl("/api/resume/upload"), {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`
            },
            body: formData
        });

        const data = await response.json();

        if (response.ok && Array.isArray(data.skills)) {
            const skillBadges = data.skills.length
                ? data.skills.map((skill) => `<span class="skill-badge">${escapeHtml(skill)}</span>`).join("")
                : '<span class="skill-badge">No skills detected</span>';
            const recommendation = data.score >= 85 ? "Top Candidate" : data.score >= 70 ? "Strong Match" : "Review Required";

            resultContainer.innerHTML = `
                <div class="analysis-result">
                    <h3>Analysis Result</h3>
                    <p class="analysis-source"><strong>Status:</strong> ${escapeHtml(data.message || "Resume analyzed successfully.")}</p>
                    <p><strong>Match Score:</strong> <span style="font-size: 1.5rem; color: var(--primary);">${data.score}%</span></p>
                    <p style="margin-top: 15px;"><strong>Extracted Skills:</strong></p>
                    <div style="text-align: center;">${skillBadges}</div>
                    <p style="margin-top: 15px;"><strong>Recommendation:</strong> ${recommendation}</p>
                </div>
            `;

            renderChart(data);
        } else {
            resultContainer.innerHTML = `<div class="analysis-error">${escapeHtml(data.message || "Resume analysis failed.")}</div>`;
        }
    } catch (error) {
        resultContainer.innerHTML = '<div class="analysis-error">Error connecting to server.</div>';
    } finally {
        if (button) {
            button.innerHTML = "Analyze Resume";
            button.disabled = false;
        }
    }
}

function renderChart(data) {
    const canvas = document.getElementById("resumeChart");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (chartInstance) {
        chartInstance.destroy();
    }

    chartInstance = new Chart(ctx, {
        type: "bar",
        data: {
            labels: ["Score", "Skills Count"],
            datasets: [{
                label: "Resume Analysis",
                data: [data.score, data.skills.length],
                backgroundColor: ["#4F46E5", "#3B82F6"]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}

function renderComparisonChart(resumes) {
    const canvas = document.getElementById("resumeChart");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (chartInstance) {
        chartInstance.destroy();
    }

    const names = resumes.map((resume, index) => resume.filename || `Resume ${index + 1}`);
    const scores = resumes.map((resume) => resume.score || 0);

    chartInstance = new Chart(ctx, {
        type: "bar",
        data: {
            labels: names,
            datasets: [{
                label: "Resume Scores",
                data: scores,
                backgroundColor: "#4F46E5"
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}

function resetFilePreview() {
    filePreview.className = "file-preview empty";
    filePreview.innerHTML = "Select a resume to preview it before analysis.";
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}
