import config, { sessionLayout } from "../config";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "./_functions/serverRequest";

function App() {
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      const response = await apiRequest({ name: 'session' }) as sessionLayout;
      if (response.admin) {
        navigate(config.loginRedirectUrl.admin);
      } else if (response.id) {
        if (response?.groupId) {
          navigate(config.loginRedirectUrl.dashboard);
        } else {
          navigate(config.loginRedirectUrl.joinGroup);
        }
      } else {
        navigate(config.loginPageUrl);
      }
    })()
  }, [navigate]);

  return null;
}

export default App;