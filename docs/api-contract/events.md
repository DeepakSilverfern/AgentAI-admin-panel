# Socket.IO events

Clients authenticate with the same access JWT as HTTP using `auth.token`. The server joins each client to `property:{id}`, `role:{role}:{propertyId}`, and `user:{id}` rooms. Events are delivered only to the audience selected by the publisher.

- `file:uploaded`: `{ propertyId, id }` to the uploading user.
- `policy.draft_ready`: `{ propertyId, draftId, suggestedPolicyId, questions }` to policy admins.
- `policy.draft_failed`: `{ propertyId, draftId }` to policy admins when the policy agent can't read an uploaded document. The draft's status becomes `Failed`; upload the document again.
- `policy:published`: `{ propertyId, policyId, versionId }` to the property.
- `approval:requested`: `{ propertyId, approvalId, kind, title }` to eligible approvers.
- `approval:decided`: `{ propertyId, approvalId, kind, status, targetId }` to the resident.
- `conversation:message`: `{ propertyId, conversationId, messageId, approvalId or runId }` to the resident.
- `message.created`: `{ propertyId, conversationId, messageId, runId? }` to the resident.
- `case:updated` or `visitor:updated`: `{ propertyId, id, status }` to the resident.
- `onboarding:checklist_updated`: `{ propertyId, caseId, item, status }` to the resident.
- `agent.step`: `{ propertyId, runId, conversationId, agent, stage, tool?, status, source?, detail? }` to the resident.
- `handoff:opened`: `{ propertyId, handoffId, conversationId, reason }` to the concierge role.
- `knowledge:updated`: collection contents or permissions changed; refresh knowledge and agent-source lists.
- `connections:updated`: connection settings or operation enablement changed; refresh connections and agent API choices.
- `agent.draft_updated`: `{ propertyId, id }` to property managers when an Agent Studio draft is saved. Drafts do not change live routing.
- `agent:updated`: `{ propertyId, agent, active }` to property admins, community managers and the concierge desk when an agent is paused or resumed.
- `preferences:updated`: `{ propertyId, muted }` to the user, so every signed-in app applies the change.
