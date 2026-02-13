"use client";

import { useState } from "react";

const ASSETS = {
  avatar: "/registration/avatar-placeholder.svg",
  camera: "/registration/icon-camera.svg",
  key: "/registration/icon-key.svg",
  eyeOff: "/visibility-off.png"
};

export default function StudentProfileEditPage() {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <main className="student-profile-edit-page">
      <section className="student-profile-edit-panel">
        <h1>რედაქტირება</h1>

        <div className="student-profile-edit-avatar-wrap">
          <div className="student-profile-edit-avatar-ring">
            <img src={ASSETS.avatar} alt="ნიკა ლიპარტელიანი" className="student-profile-edit-avatar" />
          </div>
          <button type="button" className="student-profile-edit-camera" aria-label="პროფილის ფოტოს შეცვლა">
            <img src={ASSETS.camera} alt="" aria-hidden="true" />
          </button>
        </div>

        <form className="student-profile-edit-form">
          <label className="student-profile-edit-field">
            <span>მომხმარებელი</span>
            <input type="text" defaultValue="ს.ლიპარტელიანი" />
          </label>

          <label className="student-profile-edit-field">
            <span>ტელეფონი</span>
            <input type="tel" defaultValue="+995 591 41 55 48" />
          </label>

          <label className="student-profile-edit-field">
            <span>პაროლი</span>
            <div className="student-profile-edit-password">
              <img src={ASSETS.key} alt="" aria-hidden="true" className="student-profile-edit-key" />
              <input type={showPassword ? "text" : "password"} defaultValue="*************" />
              <button
                type="button"
                className="student-profile-edit-eye"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "პაროლის დამალვა" : "პაროლის ჩვენება"}
              >
                <img src={ASSETS.eyeOff} alt="" aria-hidden="true" />
              </button>
            </div>
          </label>

          <button type="button" className="student-profile-edit-submit">
            დადასტურება
          </button>
        </form>
      </section>
    </main>
  );
}
