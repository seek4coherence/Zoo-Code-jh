import { HTMLAttributes, useState, useEffect } from "react"
import { Globe, MessageCircle } from "lucide-react"
import { VSCodeCheckbox, VSCodeTextField } from "@vscode/webview-ui-toolkit/react"

import { useAppTranslation } from "@src/i18n/TranslationContext"
import { vscode } from "@src/utils/vscode"
import { SectionHeader } from "./SectionHeader"
import { Section } from "./Section"
import { SearchableSetting } from "./SearchableSetting"

type RemoteAccessSettingsProps = HTMLAttributes<HTMLDivElement>

export const RemoteAccessSettings = ({ ...props }: RemoteAccessSettingsProps) => {
	const { t } = useAppTranslation()

	// Local state for each setting so the UI is responsive
	const [webuiEnabled, setWebuiEnabled] = useState(false)
	const [webuiPort, setWebuiPort] = useState("3000")
	const [webuiAllowRemote, setWebuiAllowRemote] = useState(false)
	const [webuiPassword, setWebuiPassword] = useState("")
	const [discordEnabled, setDiscordEnabled] = useState(false)
	const [discordBotToken, setDiscordBotToken] = useState("")
	const [discordAuthorizedUserId, setDiscordAuthorizedUserId] = useState("")

	// Settings are read from VS Code workspace configuration.
	// Initial values default to off — the user enables what they need.

	// Listen for config updates from the extension
	useEffect(() => {
		const handler = (event: MessageEvent) => {
			const message = event.data
			if (message.type === "remoteAccessConfig") {
				const c = message.config
				if (c?.webui) {
					setWebuiEnabled(c.webui.enabled ?? false)
					setWebuiPort(String(c.webui.port ?? 3000))
					setWebuiAllowRemote(c.webui.allowRemote ?? false)
					setWebuiPassword(c.webui.password ?? "")
				}
				if (c?.discord) {
					setDiscordEnabled(c.discord.enabled ?? false)
					setDiscordBotToken(c.discord.botToken ?? "")
					setDiscordAuthorizedUserId(c.discord.authorizedUserId ?? "")
				}
			}
		}
		window.addEventListener("message", handler)
		return () => window.removeEventListener("message", handler)
	}, [])

	const postUpdate = (settings: Record<string, any>) => {
		vscode.postMessage({ type: "updateSettings", updatedSettings: settings })
	}

	return (
		<div {...props}>
			{/* WebUI Section */}
			<SectionHeader>
				<div className="flex items-center gap-2">
					<Globe className="w-4 h-4" />
					<span>Remote WebUI</span>
				</div>
			</SectionHeader>
			<Section>
				<div className="space-y-6">
					<SearchableSetting
						settingId="remoteAccess-webui-enabled"
						section="remoteAccess"
						label="Enable WebUI Server">
						<VSCodeCheckbox
							checked={webuiEnabled}
							onChange={(e: any) => {
								const checked = e.target?.checked ?? false
								setWebuiEnabled(checked)
								postUpdate({ "zoo-code.remoteAccess.webui.enabled": checked })
							}}>
							Serve Zoo Code over HTTP for browser access from any device
						</VSCodeCheckbox>
					</SearchableSetting>

					<SearchableSetting
						settingId="remoteAccess-webui-port"
						section="remoteAccess"
						label="WebUI Port">
						<div className="flex flex-col gap-1">
							<span className="text-xs text-vscode-descriptionForeground">
								Port for the WebUI server (1024-65535, default 3000)
							</span>
							<VSCodeTextField
								value={webuiPort}
								onChange={(e: any) => {
									const val = e.target?.value ?? "3000"
									setWebuiPort(val)
									postUpdate({ "zoo-code.remoteAccess.webui.port": parseInt(val, 10) || 3000 })
								}}
							/>
						</div>
					</SearchableSetting>

					<SearchableSetting
						settingId="remoteAccess-webui-allowRemote"
						section="remoteAccess"
						label="Allow Remote Connections">
						<VSCodeCheckbox
							checked={webuiAllowRemote}
							onChange={(e: any) => {
								const checked = e.target?.checked ?? false
								setWebuiAllowRemote(checked)
								postUpdate({ "zoo-code.remoteAccess.webui.allowRemote": checked })
							}}>
							Bind to all network interfaces (0.0.0.0). Set a password when enabled.
						</VSCodeCheckbox>
					</SearchableSetting>

					<SearchableSetting
						settingId="remoteAccess-webui-password"
						section="remoteAccess"
						label="Access Password">
						<div className="flex flex-col gap-1">
							<span className="text-xs text-vscode-descriptionForeground">
								Required when Allow Remote Connections is enabled
							</span>
							<VSCodeTextField
								value={webuiPassword}
								type="password"
								placeholder="Enter a secure password..."
								onChange={(e: any) => {
									const val = e.target?.value ?? ""
									setWebuiPassword(val)
									postUpdate({ "zoo-code.remoteAccess.webui.password": val })
								}}
							/>
						</div>
					</SearchableSetting>
				</div>
			</Section>

			{/* Discord Section */}
			<SectionHeader>
				<div className="flex items-center gap-2">
					<MessageCircle className="w-4 h-4" />
					<span>Discord Bot</span>
				</div>
			</SectionHeader>
			<Section>
				<div className="space-y-6">
					<SearchableSetting
						settingId="remoteAccess-discord-enabled"
						section="remoteAccess"
						label="Enable Discord Bot">
						<VSCodeCheckbox
							checked={discordEnabled}
							onChange={(e: any) => {
								const checked = e.target?.checked ?? false
								setDiscordEnabled(checked)
								postUpdate({ "zoo-code.remoteAccess.discord.enabled": checked })
							}}>
							Connect a Discord bot for private DM-based agent interaction
						</VSCodeCheckbox>
					</SearchableSetting>

					<SearchableSetting
						settingId="remoteAccess-discord-botToken"
						section="remoteAccess"
						label="Bot Token">
						<div className="flex flex-col gap-1">
							<span className="text-xs text-vscode-descriptionForeground">
								From the Discord Developer Portal
							</span>
							<VSCodeTextField
								value={discordBotToken}
								type="password"
								placeholder="Paste your bot token..."
								onChange={(e: any) => {
									const val = e.target?.value ?? ""
									setDiscordBotToken(val)
									postUpdate({ "zoo-code.remoteAccess.discord.botToken": val })
								}}
							/>
						</div>
					</SearchableSetting>

					<SearchableSetting
						settingId="remoteAccess-discord-authorizedUserId"
						section="remoteAccess"
						label="Authorized Discord User ID">
						<div className="flex flex-col gap-1">
							<span className="text-xs text-vscode-descriptionForeground">
								Only this user's DMs will be processed
							</span>
							<VSCodeTextField
								value={discordAuthorizedUserId}
								placeholder="Your Discord user ID..."
								onChange={(e: any) => {
									const val = e.target?.value ?? ""
									setDiscordAuthorizedUserId(val)
									postUpdate({ "zoo-code.remoteAccess.discord.authorizedUserId": val })
								}}
							/>
						</div>
					</SearchableSetting>
				</div>
			</Section>
		</div>
	)
}
