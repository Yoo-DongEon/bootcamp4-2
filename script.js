// --- DOM 요소 가져오기 ---
const form = document.getElementById('signup-form');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const passwordConfirmInput = document.getElementById('password-confirm');
const signupBtn = document.getElementById('signup-btn');

// --- 유효성 검사 상태 ---
const validationStatus = {
    isUsernameValid: false,
    isPasswordValid: false,
    isPasswordConfirmValid: false
};

// --- (수정) 가상 데이터베이스: localStorage에서 불러오거나 없으면 기본값으로 시작 ---
let existingUsernames = JSON.parse(localStorage.getItem('usernames')) || ['test', 'admin', 'user'];


/**
 * 아이디 유효성 검사 및 중복 확인 함수
 */
function validateUsername() {
    const username = usernameInput.value;
    const msgElement = document.getElementById('username-msg');
    const usernameRegex = /^[a-zA-Z0-9]{4,12}$/; // 4~12자 영문/숫자

    if (username === "") {
        msgElement.textContent = "아이디를 입력해주세요.";
        msgElement.className = "msg error";
        validationStatus.isUsernameValid = false;
    } else if (!usernameRegex.test(username)) {
        msgElement.textContent = "4~12자의 영문 또는 숫자만 사용 가능합니다.";
        msgElement.className = "msg error";
        validationStatus.isUsernameValid = false;
    } else {
        // Ajax를 이용한 중복 확인 (가상)
        checkUsernameAvailability(username);
    }
    updateSignupButtonState();
}

/**
 * (가상 Ajax) 아이디 중복 확인 함수
 * @param {string} username - 확인할 아이디
 */
function checkUsernameAvailability(username) {
    const msgElement = document.getElementById('username-msg');
    msgElement.textContent = "중복 확인 중...";
    msgElement.className = "msg";

    // 서버에 요청을 보낸다고 가정 (setTimeout으로 비동기 흉내)
    setTimeout(() => {
        if (existingUsernames.includes(username)) {
            msgElement.textContent = "이미 사용 중인 아이디입니다.";
            msgElement.className = "msg error";
            validationStatus.isUsernameValid = false;
        } else {
            msgElement.textContent = "사용 가능한 아이디입니다.";
            msgElement.className = "msg success";
            validationStatus.isUsernameValid = true;
        }
        updateSignupButtonState();
    }, 500); // 0.5초 지연
}

/**
 * 비밀번호 유효성 검사 함수
 */
function validatePassword() {
    const password = passwordInput.value;
    const msgElement = document.getElementById('password-msg');
    // 8~16자, 영문, 숫자, 특수문자 조합
    const passwordRegex = /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[!@#$%^&*?_]).{8,16}$/;

    if (password === "") {
        msgElement.textContent = "비밀번호를 입력해주세요.";
        msgElement.className = "msg error";
        validationStatus.isPasswordValid = false;
    } else if (!passwordRegex.test(password)) {
        msgElement.textContent = "8~16자의 영문, 숫자, 특수문자(!@#$%^&*?_)를 조합해야 합니다.";
        msgElement.className = "msg error";
        validationStatus.isPasswordValid = false;
    } else {
        msgElement.textContent = "사용 가능한 비밀번호입니다.";
        msgElement.className = "msg success";
        validationStatus.isPasswordValid = true;
    }
    // 비밀번호가 변경되었으니, 비밀번호 확인 필드도 다시 검사
    validatePasswordConfirm();
    updateSignupButtonState();
}

/**
 * 비밀번호 확인 유효성 검사 함수
 */
function validatePasswordConfirm() {
    const password = passwordInput.value;
    const passwordConfirm = passwordConfirmInput.value;
    const msgElement = document.getElementById('password-confirm-msg');

    if (passwordConfirm === "" && password !== "") {
        msgElement.textContent = "비밀번호를 다시 한번 입력해주세요.";
        msgElement.className = "msg error";
        validationStatus.isPasswordConfirmValid = false;
    } else if (password !== passwordConfirm) {
        msgElement.textContent = "비밀번호가 일치하지 않습니다.";
        msgElement.className = "msg error";
        validationStatus.isPasswordConfirmValid = false;
    } else if (passwordConfirm !== "" && password === passwordConfirm) {
        msgElement.textContent = "비밀번호가 일치합니다.";
        msgElement.className = "msg success";
        validationStatus.isPasswordConfirmValid = true;
    } else {
        msgElement.textContent = "";
        validationStatus.isPasswordConfirmValid = false;
    }
    updateSignupButtonState();
}

/**
 * 모든 유효성 검사 통과 여부에 따라 가입 버튼 활성화/비활성화
 */
function updateSignupButtonState() {
    const { isUsernameValid, isPasswordValid, isPasswordConfirmValid } = validationStatus;
    if (isUsernameValid && isPasswordValid && isPasswordConfirmValid) {
        signupBtn.disabled = false;
    } else {
        signupBtn.disabled = true;
    }
}

// --- 이벤트 리스너 등록 ---
usernameInput.addEventListener('input', validateUsername);
passwordInput.addEventListener('input', validatePassword);
passwordConfirmInput.addEventListener('input', validatePasswordConfirm);

form.addEventListener('submit', function(event) {
    event.preventDefault(); // 폼 기본 제출 동작 방지
    
    const { isUsernameValid, isPasswordValid, isPasswordConfirmValid } = validationStatus;
    if (isUsernameValid && isPasswordValid && isPasswordConfirmValid) {
        alert('회원가입이 성공적으로 완료되었습니다!');
        
        // --- (추가) 회원가입 성공 시 아이디를 배열에 추가하고 localStorage에 저장 ---
        const newUsername = usernameInput.value;
        existingUsernames.push(newUsername); // 현재 세션의 배열에 아이디 추가
        localStorage.setItem('usernames', JSON.stringify(existingUsernames)); // 로컬 저장소 업데이트

        // 폼 초기화
        form.reset();
        document.getElementById('username-msg').textContent = '';
        document.getElementById('password-msg').textContent = '';
        document.getElementById('password-confirm-msg').textContent = '';
        updateSignupButtonState();

    } else {
        alert('입력 정보를 다시 확인해주세요.');
    }
});