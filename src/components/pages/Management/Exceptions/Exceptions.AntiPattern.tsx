import { useStore } from '../../../../store/storeContext';
import { formatDueAt } from '../../../../lib/dates';
import { reasonLabel } from '../analytics';
import styles from './Exceptions.AntiPattern.module.css';

/**
 * Exception handling, done badly. A deliberate teaching example.
 *
 * A sibling of `Exceptions`, not a variant, for the same reason as the driver
 * anti-pattern: the faults are structural. There is no filter, no sort and no
 * way to settle anything, so the screen reports without letting anyone act;
 * the queue is one justified paragraph rather than a list; the table beneath
 * has no header row; and open against settled is carried by colour alone.
 *
 * It reads the same exceptions from the same store as the real screen.
 *
 * What it gets wrong, in the terms Task 3a asks for:
 *
 * | Principle | The real screen | This one |
 * |---|---|---|
 * | Large amounts of text | A scannable list | One justified wall |
 * | No user interaction | Filter, sort, resolve | Read-only, nothing to do |
 * | Informative content | Counts lead the screen | Counts buried mid-sentence |
 * | Appropriate colours | Colour plus text and shape | Colour is the only signal |
 * | Easy to navigate | Headed, sortable table | Headerless grid |
 *
 * Do not copy anything from this file.
 */
export function ExceptionsAntiPattern() {
  const { state } = useStore();
  const reference = (orderId: string) =>
    state.orders.find(order => order.id === orderId)?.reference ?? orderId;

  return (
    <div className={styles.page}>
      {/* Not a heading, so there is nothing to navigate the page by. */}
      <div className={styles.title}>Exceptions</div>

      {/*
       * Everything as continuous prose. The counts a manager actually wants
       * are in here somewhere, which is the same as not having them.
       */}
      <p className={styles.wall}>
        {state.exceptions.map(exception => (
          <span key={exception.id}>
            {`${reasonLabel(exception.reason)} was raised by the ${exception.raisedBy} against `}
            {`${reference(exception.orderId)} on ${formatDueAt(exception.raisedAt)} and is `}
            {/* Colour, and nothing else, tells you whether this is settled. */}
            <span className={exception.resolved ? styles.settled : styles.open}>
              {exception.resolved ? 'closed' : 'open'}
            </span>
            {exception.note ? `, noted as ${exception.note}` : ''}
            {'. '}
          </span>
        ))}
      </p>

      {/* The same records again, in a table with no header row. */}
      <table className={styles.grid}>
        <tbody>
          {state.exceptions.map(exception => (
            <tr key={exception.id}>
              <td>{exception.id}</td>
              <td>{reference(exception.orderId)}</td>
              <td>{exception.reason}</td>
              <td>{exception.raisedBy}</td>
              <td>{exception.raisedAt}</td>
              <td className={exception.resolved ? styles.settled : styles.open}>
                {exception.resolved ? 'Y' : 'N'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
