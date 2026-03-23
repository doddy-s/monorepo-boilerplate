import { RedisClient } from "bun";
import { env } from "./env.lib";

const redis = new RedisClient(env.REDIS_URL);

export default redis;
