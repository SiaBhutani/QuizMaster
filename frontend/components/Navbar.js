export default {
  template: `
    <div class="p-3 d-flex justify-content-between align-items-center shadow m-2 fw-bold" style="background-color : white;">
    <div>
        <p class="text-decoration-none text-dark m-2">Quiz Master</p>
    </div>
    <div>
        <router-link class="text-decoration-none m-2 text-dark" v-if="!$store.state.loggedIn" to='/'>Home</router-link>
        <router-link class="text-decoration-none text-dark m-2" v-if="!$store.state.loggedIn" to='/login'>Login</router-link>
        <router-link class="text-decoration-none text-dark m-2" v-if="!$store.state.loggedIn" to='/register'>Register</router-link>
        <router-link class="text-decoration-none text-dark m-2" v-if="$store.state.loggedIn && $store.state.role == 'admin'" to='/admin-dashboard'>Admin Dashboard</router-link>
        <router-link class="text-decoration-none text-dark m-2" v-if="$store.state.loggedIn && $store.state.role == 'admin'" to='/users'>Users</router-link>
        <router-link class="text-decoration-none text-dark m-2" v-if="$store.state.loggedIn && $store.state.role == 'admin'" to='/stats'>Statistics</router-link>

        <router-link class="text-decoration-none text-dark m-2" v-if="$store.state.loggedIn && $store.state.role == 'user'" to='/udashboard'>Home</router-link>
        <router-link class="text-decoration-none text-dark m-2" v-if="$store.state.loggedIn && $store.state.role == 'user'" to='/my-scores'>Score</router-link>
        <router-link class="text-decoration-none text-dark m-2 me-4" v-if="$store.state.loggedIn && $store.state.role == 'user'" to='/summary'>Summary</router-link>
    
        <button class="btn btn-danger me-3" v-if="$store.state.loggedIn" @click="logout">Logout</button>
    
    </div>
    </div>
    `,
  methods: {
    logout() {
      this.$store.commit("logout");
      this.$router.push("/"); // redirect to home
    },
  },
};
