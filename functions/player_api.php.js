import { relay } from "./_relay.js";
export const onRequest = ({ request }) => relay(request, "/player_api.php");
