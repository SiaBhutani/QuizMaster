import Navbar from "./components/Navbar.js";
import router from "./utils/router.js";
import store from "./utils/store.js";

const app = new Vue({
  el: "#app",
  template: `
        <div style="background-color:#e9ecef; min-height:100vh">
            <Navbar />
            <router-view></router-view>
        </div>
    `,
  components: {
    Navbar,
  },
  router,
  store,
});
