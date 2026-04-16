window.loadAllResumes = async function () {
    const token = localStorage.getItem("token");
    if (!token) {
        alert("Please login first");
        window.location.href = "user-login.html";
        return;
    }

    const res = await fetch("/api/resume/all", {
        headers: { "Authorization": `Bearer ${token}` }
    });
    const data = await res.json();
    renderComparisonChart(data);
};

async function uploadResume(){
    const token = localStorage.getItem("token");
    if(!token){
        alert("Please login first");
        window.location.href = "user-login.html";
        return;
    }

    const fileInput = document.getElementById("resumeFile");
    if(fileInput.files.length === 0){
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

    try{
const response = await fetch("/api/resume/upload",{
            method:"POST",
            headers: {
                "Authorization": `Bearer ${token}`
            },
            body:formData
        });

        const data = await response.json();

        if(data.skills){
            const skillBadges = data.skills.map(skill => `<span class="skill-badge">${skill}</span>`).join('');
            const recommendation = data.score >= 85 ? "🌟 Top Candidate" : data.score >= 70 ? "✅ Strong Match" : "⚠️ Review Required";
            document.getElementById("result").innerHTML =
                `<div class="analysis-result">
                    <h3>📊 Analysis Result</h3>
                    <p class="analysis-source"><strong>📌 Source:</strong> ${data.message}</p>
                    <p><strong>🎯 Match Score:</strong> <span style="font-size: 1.5rem; color: var(--primary);">${data.score}%</span></p>
                    <p style="margin-top: 15px;"><strong>💡 Extracted Skills:</strong></p>
                    <div style="text-align: center;">${skillBadges}</div>
                    <p style="margin-top: 15px;"><strong>🎓 Recommendation:</strong> ${recommendation}</p>
                </div>`;
            renderChart(data);
        } else {
            document.getElementById("result").innerHTML = `<div class="analysis-error">⚠️ ${data.message}</div>`;
        }
    } catch(err){
        document.getElementById("result").innerHTML = "Error connecting to server";
    }

    if (button) {
        button.innerHTML = 'Analyze Resume';
        button.disabled = false;
    }
}

let chartInstance;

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

    const names = resumes.map((r, i) => "Resume " + (i + 1));
    const scores = resumes.map(r => r.score || 0);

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
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}