export default {
  template: `
    <div class="d-flex justify-content-center align-items-center bg-light" style="height: 90vh;">
  <div class="bg-white p-5 rounded shadow w-100" style="max-width: 400px;">
    <h3 class="text-center mb-4">Login</h3>

    <div class="form-group mb-3">
      <input
        type="email"
        class="form-control"
        placeholder="Email"
        v-model="email"
      />
    </div>

    <div class="form-group mb-4">
      <input
        type="password"
        class="form-control"
        placeholder="Password"
        v-model="password"
      />
    </div>

    <button class="btn btn-primary w-100" @click="submitLogin">Login</button>
  </div>
</div>

    `,
  data() {
    return {
      email: null,
      password: null,
    };
  },
  methods: {
    async submitLogin() {
      const res = await fetch(location.origin + "/login", {
        method: "POST",
        headers: { "Content-type": "application/json" },
        body: JSON.stringify({
          email: this.email,
          password: this.password,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        console.log("We are logged in");
        console.log(data);

        localStorage.setItem("user", JSON.stringify(data));
        this.$store.commit("setUser");

        alert("Logged In Successfully");

        if (data.role === "admin") {
          this.$router.push("/admin-dashboard");
        } else {
          this.$router.push("/udashboard");
        }
      } else {
        // 👇 Show the actual message returned from the Flask backend
        alert(data.message || "Login failed");
      }
    },
  },
};
