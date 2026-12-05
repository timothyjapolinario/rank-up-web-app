import { Link } from "@tanstack/react-router";
import type { Hub } from "../../services/publicDataService";

import { NativeSelect } from "./ui/native-select";

export default function PublicHeader({
  hubs,
  hubId,
  onHubChange,
}: {
  hubs: Hub[];
  hubId: string;
  onHubChange: (hubId: string) => void;
}) {
  return (
    <header className="public-header">
      <div className="public-header-inner">
        <Link to="/" className="public-brand" aria-label="RankUp leaderboard">
          <img
            className="public-brand-mark"
            src="/Bright%20Lime%20RankUp%20R-and-Arrow%20Icon.png"
            alt=""
          />
          <span>
            rank<span>up</span>
            <small>COMPETITIVE RANKINGS</small>
          </span>
        </Link>
        <nav className="public-nav" aria-label="Main navigation">
          <Link
            to="/"
            activeOptions={{ exact: true }}
            activeProps={{ className: "public-nav-link active" }}
            className="public-nav-link"
          >
            Leaderboard
          </Link>
          <Link
            to="/matches"
            activeProps={{ className: "public-nav-link active" }}
            className="public-nav-link"
          >
            Matches
          </Link>
          <Link
            to="/sessions"
            activeProps={{ className: "public-nav-link active" }}
            className="public-nav-link"
          >
            Sessions
          </Link>
        </nav>
        <div className="public-hub-picker">
          <span>HUB</span>
          <NativeSelect
            aria-label="Select hub"
            value={hubId}
            onChange={(event) => onHubChange(event.target.value)}
            disabled={!hubs.length}
          >
            {hubs.length ? (
              hubs.map((hub) => (
                <option key={hub.id} value={hub.id}>
                  {hub.name}
                </option>
              ))
            ) : (
              <option value="">No hub(s) available</option>
            )}
          </NativeSelect>
        </div>
      </div>
    </header>
  );
}
