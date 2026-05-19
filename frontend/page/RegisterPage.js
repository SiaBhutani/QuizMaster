export default {
  template: `
    <div class="d-flex justify-content-center align-items-center bg-light" style="height: 100vh;">
      <div class="bg-white p-5 rounded shadow" style="width: 100%; max-width: 400px;">
        <h3 class="text-center mb-4">Register</h3>

        <div class="form-group mb-3">
          <input type="text" class="form-control" placeholder="Full Name" v-model="fullname" />
        </div>

        <div class="form-group mb-3">
          <input type="email" class="form-control" placeholder="Email" v-model="email" />
        </div>

        <div class="form-group mb-3">
          <input type="password" class="form-control" placeholder="Password" v-model="password" />
        </div>

        <div class="form-group mb-3">
          <input type="text" class="form-control" placeholder="Qualification" v-model="qualification" />
        </div>

        <div class="form-group mb-3">
          <input type="date" class="form-control" placeholder="Date of Birth" v-model="dob" />
        </div>

        <button class="btn btn-success w-100" @click="submitRegister">Register</button>
      </div>
    </div>
  `,
  data() {
    return {
      fullname: null,
      email: null,
      password: null,
      qualification: null,
      dob: null,
      role: null,
    };
  },
  methods: {
    async submitRegister() {
      const res = await fetch(location.origin + "/register", {
        method: "POST",
        headers: { "Content-type": "application/json" },
        body: JSON.stringify({
          fullname: this.fullname,
          email: this.email,
          password: this.password,
          qualification: this.qualification,
          dob: this.dob,
        }),
      });
      if (res.ok) {
        console.log("We are registered");
        this.$router.push("/login");
      } else {
        console.log("Registration failed");
      }
    },
  },
};
