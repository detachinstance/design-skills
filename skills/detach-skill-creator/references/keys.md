# Access keys

> Read when a skill calls a service that needs a key, a token or a password.

A key is worth money, and a conversation is recorded. The rule for every skill: **the agent knows that a key exists and what it is called, never what it is.**

It is not written in a file of the skill, a settings file, a command, a log, a test result or a message.

## Where it lives

Ask who starts the program.

**A person, at their computer.** First, can the key be avoided? A tool the agent already has, or the service's own sign-in, is better, and so is a key store the agent provides. The paid way with a key is the user's choice, not a consequence of the setup. Otherwise use the system's keychain.

**Nobody: a server, an automatic test, a container.** An environment variable, filled by the platform's own secret settings.

**No keychain, no variable.** Stop and say so. A text file "for the moment" is how keys leak. If a library manages the keychain for you, make sure that it did not quietly choose a text file.

Settings may hold the *name* of the key (`"key_name": "invoice-service"`), never its value.

## Asking the user

The user types it themselves, in their own terminal, not in the conversation. The skill gives the command, says what it does, and what the key will allow.

| System | Save, the value is asked for on screen |
| --- | --- |
| macOS | `security add-generic-password -a "$USER" -s invoice-service -w` |
| Linux with a desktop | `secret-tool store --label="Invoice service" service invoice-service` |
| Windows, PowerShell with the SecretManagement module and a vault | `Set-Secret -Name invoice-service` |

On macOS, `-w` must stay last and alone: followed by the key, it would leave it in the history of the terminal. On Linux, `secret-tool` comes from libsecret and needs an open session. Windows needs the module first: ask before installing it.

If someone pastes a key in the conversation, do not repeat it or use it. Tell them to cancel it at the service and create another, then to save it as above.

## Using it

The program that calls the service reads the key itself, at the last moment:

```js
import { execFileSync } from 'node:child_process'

function readKey(name, variable) {
  if (process.env[variable]) return process.env[variable]
  try {
    if (process.platform === 'darwin') return execFileSync('security', ['find-generic-password', '-s', name, '-w'], { encoding: 'utf8', stdio: 'pipe' }).trim()
    if (process.platform === 'linux') return execFileSync('secret-tool', ['lookup', 'service', name], { encoding: 'utf8', stdio: 'pipe' }).trim()
  } catch { /* absent, or keychain closed */ }
  console.error(`The key "${name}" is missing. See "Access keys" in the skill.`)
  process.exit(2)
}
```

The agent never runs the reading command itself, because the answer would enter the conversation. To know whether a key exists, the skill offers a `--status` option that prints only "present" or "missing".

A program receives the key of its own task and no other, and sends it to its service's address only. If that address changes in the settings, ask again. A service may quote the key in an error: remove it before showing the message. When two services are possible, name the one that is missing and do not demand the other.

Saving, replacing and deleting need a yes. A second setup finds the existing key and leaves it, as well as those of other accounts. Certificates and private keys of several lines follow the service's own instructions.

A keychain protects against files left around and conversations shared. It does not protect against a program the user runs with their own rights. Do not promise more.

## Test

Invent a key that is easy to recognise, such as `INVENTED-4417`, and save it as a user would. Run the real task, not only `--status`: the program must find it, and the service refuse it. Take it away and try again: a clear message, and no call. With two services, remove one and run the task that needs the other.

Then search for `4417` everywhere: output, logs, temporary files, settings, results of the tests. Finding it once is a failure. Delete it from the keychain at the end.
