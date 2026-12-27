import { Toaster } from "react-hot-toast";
import { Provider } from "react-redux";
import { RouterProvider } from "react-router-dom";
import { PersistGate } from "redux-persist/integration/react";
import { FullPageLoader } from "./components/feedback/FullPageLoader.jsx";
import { persistor, store } from "./redux/store.js";
import { router } from "./router/index.jsx";

export function App() {
  return (
    <Provider store={store}>
      <PersistGate persistor={persistor} loading={<FullPageLoader />}>
        <RouterProvider router={router} future={{ v7_startTransition: true }} />
      </PersistGate>
      {/* Below the top bar, so the bell stays reachable. */}
      <Toaster position="top-right" containerStyle={{ top: 72 }} />
    </Provider>
  );
}
