// ==============================
// GLOBAL HELPERS
// ==============================
function initCaps(val) {
  return val.replace(/(^\w{1})|(\s+\w{1})/g, l => l.toUpperCase());
}

function onlyLowercase(val) {
  return val.replace(/\s/g, '').toLowerCase();
}

function onlyDigits(val) {
  return val.replace(/[^\d]/g, '');
}

// ==============================
// GLOBAL MODAL INSTANCE
// ==============================
let uploadModal = null;

// ==============================
// OPEN MODAL + SET JOB DATA
// ==============================
function fillJobDetails(jobId, jobTitle, id, cCode, cName, company) {
  document.getElementById("jobDisplay").textContent = `${jobId} | ${jobTitle}`;

  document.getElementById("jobIdHidden").value = id;
  document.getElementById("cCode").value = cCode;
  document.getElementById("cName").value = cName;
  document.getElementById("company").value = company;
  const form = document.getElementById("myForm");
  form.style.display = "block";
  uploadModal.show();
}

// ==============================
// MAIN INIT
// ==============================
document.addEventListener("DOMContentLoaded", function () {

  // -----------------------------
  // MODAL INIT
  // -----------------------------
  const modalEl = document.getElementById("uploadResumeModal");
  uploadModal = new bootstrap.Modal(modalEl);

  // -----------------------------
  // DOM ELEMENTS
  // -----------------------------
  const form = document.getElementById("myForm");
  const backBtn = document.getElementById("back-btn");
  const closeBtn = document.getElementById("close-btn");
  const crossBtn = document.getElementById("crossBtn");
  const successDiv = document.getElementById("jobThankYouMessage");

  const canNameInput = document.getElementById("canName");
  const mobInput = document.getElementById("mobNum");
  const emailInput = document.getElementById("email");
  const resumeInput = document.getElementById("resume");
  const jdInput = document.getElementById("jobDesc");
  const jobDisplay = document.getElementById("jobDisplay");

  const canNameError = document.getElementById("canNameError");
  const mobError = document.getElementById("mobError");
  const emailError = document.getElementById("emailError");
  const resumeError = document.getElementById("resumeError");

  const container = document.querySelector(".accrodion-grp");

  // ==============================
  // INPUT HANDLING
  // ==============================
  canNameInput?.addEventListener("input", () => {
    canNameInput.value = initCaps(canNameInput.value);
    clearError(canNameInput);
  });

  mobInput?.addEventListener("input", () => {
    mobInput.value = onlyDigits(mobInput.value);
    clearError(mobInput);
  });

  emailInput?.addEventListener("input", () => {
    emailInput.value = onlyLowercase(emailInput.value);
    clearError(emailInput);
  });

  resumeInput?.addEventListener("change", () => {
    clearError(resumeInput);
  });

  // ==============================
  // ERROR HANDLING
  // ==============================
  function clearError(input) {
    const map = {
      canName: canNameError,
      mobNum: mobError,
      email: emailError,
      resume: resumeError
    };

    const errorEl = map[input.id];
    if (errorEl) errorEl.textContent = "";

    input.classList.remove("input-error");

    const errorDiv = document.getElementById("formMessage");
    errorDiv.textContent = "";
  }

  function clearAllErrors() {
    document.querySelectorAll(".error").forEach(el => el.textContent = "");
    document.querySelectorAll(".input-error").forEach(el => el.classList.remove("input-error"));
    const errorDiv = document.getElementById("formMessage");
    errorDiv.textContent = "";
  }

  // ==============================
  // VALIDATION
  // ==============================
  function validateForm() {
    let valid = true;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^\d{10}$/;

    if (!canNameInput.value.trim()) {
      canNameError.textContent = "Candidate Name is required";
      canNameInput.classList.add("input-error");
      valid = false;
    }

    if (!phoneRegex.test(mobInput.value)) {
      mobError.textContent = "Enter valid 10-digit number";
      mobInput.classList.add("input-error");
      valid = false;
    }

    if (!emailRegex.test(emailInput.value)) {
      emailError.textContent = "Invalid email";
      emailInput.classList.add("input-error");
      valid = false;
    }

    const file = resumeInput.files[0];
    if (!file) {
      resumeError.textContent = "Resume required";
      valid = false;
    } else if (file.size > 2 * 1024 * 1024) {
      resumeError.textContent = "Max 2MB allowed";
      valid = false;
    }

    return valid;
  }

  // ==============================
  // FORM SUBMIT
  // ==============================
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (validateForm()) {
      const canName = canNameInput.value.trim();
      const mobileNum = mobInput.value.trim();
      const mail = emailInput.value.trim();
      const jd = jdInput.value.trim();
      const jobD = jobDisplay?.textContent.split('|');
      const id = document.getElementById("jobIdHidden");
      const cCode = document.getElementById("cCode");
      const cName = document.getElementById("cName");
      const company = document.getElementById("company");
      const jobId = jobD?.length > 0 ? jobD[0] : '';
      const jobTitle = jobD?.length > 0 ? jobD[1] : '';
      const submitBtn = document.getElementById("submitBtn");
      const originalBtnHTML = submitBtn.innerHTML;
      submitBtn.disabled = true;
      closeBtn.disabled = true;
      crossBtn.disabled = true;
      submitBtn.innerHTML = `Submitting... <span><i class="fa-solid fa-spinner fa-spin"></i></span>`;
      const reqBody = {
        mailType: "Job Application",
        company: company.value,
        cName: cName.value,
        cCode: cCode.value,
        canName,
        mail,
        mobileNum,
        jobId, jobTitle, job: id.value,
        toMails: '',
        subject: `${jobId} : ${jobTitle} : ${canName}`,
        content: `<p>Please find the following <b>Job Application</b><br><br> 
                  Job ID: <b>${jobId}</b><br>
                  Job Title: <b>${jobTitle}</b><br>  
                  Candidate Name: <b>${canName}</b><br> 
                  Email ID: <b> ${mail}</b><br>
                  Phone Number: <b>${mobileNum}</b><br>
                  Message: <b> ${jd}</b><br><br
                  </p>`,
        appObj: {
          toEmail: mail,
          subject: `Epic IT - ${jobId}-${jobTitle}`,
          content: `<p>Hi ${canName}, <br><br>
                    We've received your application for the ${jobTitle} position and would like to thank you for your interest in career opportunities with Epic IT!<br><br>
                    Our Talent Acquisition team will carefully assess your qualifications for the role(s) you selected. If you are selected for further consideration, we will get in touch with you.<br><br>
                    Sincerely,<br>
                    Epic IT Solutions LLC<br><br>
                    Note: Please do not reply. This is an unmonitored inbox.
                    </p>`
        }
      };
      const now = new Date();
      const formatted = cCode.value + now.getFullYear().toString() +
        (now.getMonth() + 1).toString().padStart(2, '0') +
        now.getDate().toString().padStart(2, '0') +
        now.getHours().toString().padStart(2, '0') +
        now.getMinutes().toString().padStart(2, '0') +
        now.getSeconds().toString().padStart(2, '0');

      const formData = new FormData();

      const files = [resumeInput.files[0]]
      formData.append("mailData", JSON.stringify(reqBody));
      files.forEach(item => formData.append("files", item))
      fetch(`https://infapi.skillworksit.com/cwmsapi/cwms/v1/cmp-job/apply/mail/${formatted}`, {
        method: 'POST',
        body: formData
      }).then(res => res.json()).then(resObj => {
        const rdmsg = resObj?.resData?.message
        const msg = rdmsg?.aPhone ? 'You have already applied with this Phone Number' : rdmsg?.aEmail ? 'You have already applied with this Email' : '';
        if (resObj.status == '200') {
          form.style.display = "none";
          const succDiv = document.getElementById("jobThankYouMessage");
          succDiv.style.display = "block";
          const backBtn = document.getElementById("back-btn");
          backBtn.style.display = "block";
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHTML;
          closeBtn.disabled = false;
          crossBtn.disabled = false;
          form.reset();
        } else if (resObj.status === '103') {
          const errorDiv = document.getElementById("formMessage");
          errorDiv.textContent = msg;
          errorDiv.style.color = "red";
          errorDiv.style.textAlign = 'center';
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHTML;
          closeBtn.disabled = false;
          crossBtn.disabled = false;
        } else {
          const errorDiv = document.getElementById("formMessage");
          errorDiv.textContent = "Job application submission failed. Please try again.";
          errorDiv.style.color = "red";
          errorDiv.style.textAlign = 'center';
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHTML;
          closeBtn.disabled = false;
          crossBtn.disabled = false;
        }
      }).catch(error => {
        const errorDiv = document.getElementById("formMessage");
        errorDiv.textContent = "Job application submission failed. Please try again.";
        errorDiv.style.color = "red";
        errorDiv.style.textAlign = 'center';
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHTML;
        submitBtn.textContent = "Submit";
        backBtn.disabled = false;
        crossBtn.disabled = false;
      });
    }
  })

  // ==============================
  // MODAL BUTTONS
  // ==============================
  closeBtn?.addEventListener("click", () => {
    clearAllErrors();
    form.reset();
    uploadModal.hide();
    successDiv.style.display = "none";
    backBtn.style.display = "none";
  });

  backBtn?.addEventListener("click", () => {
    clearAllErrors();
    successDiv.style.display = "none";
    backBtn.style.display = "none";
    form.reset();
    uploadModal.hide();
  });

  crossBtn?.addEventListener("click", () => {
    clearAllErrors();
    form.reset();
    uploadModal.hide();
    successDiv.style.display = "none";
    backBtn.style.display = "none";
  });
  // ==============================
  // FETCH JOBS (ACTIVE)
  // ==============================
  fetch("https://infapi.skillworksit.com/cwmsapi/cwms/v1/companies/jobs/active/list")
    .then(res => res.json())
    .then(resObj => {
      const jobs = resObj?.resData?.result;
      if (!Array.isArray(jobs)) return;

      container.innerHTML = "";

      jobs.forEach((job, index) => {

        const jpDate = new Date(job.jpDtStr).toLocaleDateString();
        const jeDate = job.jeDtStr ? new Date(job.jeDtStr).toLocaleDateString() : "N/A";

        const jobHTML = `
          <div class="accrodion ${index === 0 ? "active" : ""}">
            <div class="accrodion-title">
              <h4>${job.jobID} - ${job.jTitle}</h4>
            </div>

            <div class="accrodion-content" style="${index === 0 ? "display:block;" : "display:none;"}">
              <div class="inner">
                <div class="table-responsive">
                  <table class="table table-bordered table-hover">
                    <tbody>
                      <tr><td><strong>Experience</strong> : ${job.jExp}</td></tr>
                      <tr><td><strong>Openings</strong> : ${job.jPstns}</td></tr>
                      <tr><td><strong>Location</strong> : ${job.jLoc}</td></tr>
                      <tr><td><strong>Post Date</strong> : ${jpDate}</td></tr>
                      <tr><td><strong>Expiry Date</strong> : ${jeDate}</td></tr>
                      <tr><td><strong>Company</strong> : ${job.jCompany}</td></tr>
                      <tr><td><strong>Description</strong> : ${job.jDesc}</td></tr>
                      <tr>
                        <td>
                          <button class="btn btn-primary"
                            onclick="fillJobDetails('${job.jobID}', '${job.jTitle}', '${job._id}', '${job.cCode}', '${job.cName}', '${job.company}')">
                            Apply Now
                          </button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        `;

        container.insertAdjacentHTML("beforeend", jobHTML);
      });

      initAccordion();
    })
    .catch(err => console.error("Error fetching jobs:", err));

  // ==============================
  // ACCORDION LOGIC
  // ==============================
  function initAccordion() {
    const accordions = document.querySelectorAll(".accrodion");

    accordions.forEach(acc => {
      acc.querySelector(".accrodion-title").addEventListener("click", () => {

        const isActive = acc.classList.contains("active");

        // close all
        accordions.forEach(a => {
          a.classList.remove("active");
          a.querySelector(".accrodion-content").style.display = "none";
        });

        // open selected
        if (!isActive) {
          acc.classList.add("active");
          acc.querySelector(".accrodion-content").style.display = "block";
        }
      });
    });
  }

});