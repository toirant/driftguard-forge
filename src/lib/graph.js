import api from "@forge/api";

/**
 * Teamwork Graph client. New apps must use curated queries or persisted
 * Cypher queries; raw cypherQuery is not available.
 *
 * Week 4 will register any extra persisted query if a curated field cannot
 * cover a needed traversal. An organization admin must grant the graph
 * scopes at install time or queries return empty results without error.
 */

async function requestGraph(query, variables) {
  const response = await api.asUser().requestTeamworkGraph(query, variables);
  const payload = await response.json();
  if (payload.errors?.length) {
    console.log(`Teamwork Graph errors: ${JSON.stringify(payload.errors)}`);
  }
  return payload;
}

const TEAMS_QUERY = `
  query driftguard_userTeams($userId: ID!) {
    atlassianUserInTeams(userId: $userId, first: 25) {
      edges {
        node {
          ... on AtlassianTeam {
            id
            displayName
          }
        }
      }
    }
  }
`;

const CONTRIBUTORS_QUERY = `
  query driftguard_pageContributors($id: ID!) {
    confluencePageContributors(id: $id, first: 25) {
      edges {
        node {
          ... on AtlassianUser {
            id
            displayName
          }
        }
      }
    }
  }
`;

function userAri(accountId) {
  return `ari:cloud:identity::user/${accountId}`;
}

function pageAri(cloudId, pageId) {
  return `ari:cloud:confluence:${cloudId}:page/${pageId}`;
}

function edgesOf(payload, field) {
  return payload?.data?.[field]?.edges || [];
}

export async function listTeamsForUser(accountId) {
  if (!accountId) return [];
  try {
    const payload = await requestGraph(TEAMS_QUERY, { userId: userAri(accountId) });
    return edgesOf(payload, "atlassianUserInTeams")
      .map((edge) => edge?.node)
      .filter((node) => node?.id)
      .map((node) => ({ id: node.id, displayName: node.displayName || node.id, source: "teamwork-graph" }));
  } catch (error) {
    console.log(`listTeamsForUser failed: ${error.message}`);
    return [];
  }
}

export async function listPageContributors(cloudId, pageId) {
  if (!cloudId || !pageId) return [];
  try {
    const payload = await requestGraph(CONTRIBUTORS_QUERY, { id: pageAri(cloudId, pageId) });
    return edgesOf(payload, "confluencePageContributors")
      .map((edge) => edge?.node)
      .filter((node) => node?.id)
      .map((node) => ({
        id: node.id,
        displayName: node.displayName || node.id,
        role: "page-contributor",
        source: "teamwork-graph",
      }));
  } catch (error) {
    console.log(`listPageContributors failed: ${error.message}`);
    return [];
  }
}

export async function collectGraphStakeholders({ accountIds = [], cloudId, pageIds = [] }) {
  const teams = [];
  const contributors = [];
  for (const accountId of accountIds) {
    const found = await listTeamsForUser(accountId);
    for (const team of found) {
      if (!teams.some((row) => row.id === team.id)) teams.push(team);
    }
  }
  for (const pageId of pageIds) {
    const found = await listPageContributors(cloudId, pageId);
    for (const person of found) {
      if (!contributors.some((row) => row.id === person.id)) contributors.push(person);
    }
  }
  return { teams, contributors };
}
