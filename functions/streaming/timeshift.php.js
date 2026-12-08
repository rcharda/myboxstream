import { relay } from "../_relay.js";
export const onRequest = ({ request }) => relay(request, "/streaming/timeshift.php");
