import { APITester } from "./APITester";
import { BrowserRouter, Routes, Route } from "react-router";
import {VideoPage} from "./screens/VideoPage"
import { SignIn } from "./screens/SignIn";
import { SignUp } from "./screens/SignUp";
import { Landing } from "./screens/Landing";

export function App() {
  return (
    <div>
      <BrowserRouter>
          <Routes>
            <Route path="/watch" element={<VideoPage />}/>
            <Route path="/signin" element={<SignIn />}/>
            <Route path="/signup" element={<SignUp />}/>
            <Route path="/" element={<Landing />}/>
          </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
