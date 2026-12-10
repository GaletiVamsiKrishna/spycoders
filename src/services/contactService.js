import { remoteApi } from './apiClient';

/**
 * [Topic 13] POST a contact message to the public DummyJSON test API.
 * DummyJSON simulates creating a post and returns it with an id (nothing is really stored).
 */
export async function sendContactMessage({ name, email, topic, message }) {
  const { data } = await remoteApi.post('/posts/add', {
    userId: 1,
    title: `[${topic}] message from ${name} <${email}>`,
    body: message,
  });
  return { ticketId: `TKT-${data.id}` };
}
