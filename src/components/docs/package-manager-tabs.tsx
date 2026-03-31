"use client"

import { useState } from "react"
import { Check, Copy } from "lucide-react"
import { cn } from "@/lib/utils"

const packageManagers = [
  { name: "npm", label: "npm" },
  { name: "pnpm", label: "pnpm" },
  { name: "yarn", label: "Yarn" },
  { name: "bun", label: "Bun" },
] as const

type PackageManager = (typeof packageManagers)[number]["name"]

type InstallationType = "cli" | "manual"

interface PackageManagerTabsProps {
  command: string
  className?: string
}

function getCommandForManager(command: string, manager: PackageManager): string {
  // Replace npx with the appropriate runner
  if (command.startsWith("npx ")) {
    const rest = command.slice(4)
    switch (manager) {
      case "npm":
        return `npx ${rest}`
      case "pnpm":
        return `pnpm dlx ${rest}`
      case "yarn":
        return `yarn dlx ${rest}`
      case "bun":
        return `bunx ${rest}`
    }
  }
  
  // Replace npm install with appropriate install command
  if (command.startsWith("npm install ") || command.startsWith("npm i ")) {
    const rest = command.startsWith("npm install ") 
      ? command.slice(12) 
      : command.slice(6)
    switch (manager) {
      case "npm":
        return `npm install ${rest}`
      case "pnpm":
        return `pnpm add ${rest}`
      case "yarn":
        return `yarn add ${rest}`
      case "bun":
        return `bun add ${rest}`
    }
  }
  
  return command
}

// Step components for manual installation
const Step = ({ className, ...props }: React.ComponentProps<"h3">) => {
  return (
    <h3
      className={cn(
        "mt-8 scroll-m-32 text-lg font-medium tracking-tight",
        className
      )}
      {...props}
    />
  )
}

const Steps = ({ className, ...props }: React.ComponentProps<"div">) => {
  return (
    <div
      className={cn(
        "[&>h3]:step steps mb-12 [counter-reset:step] md:ml-4 md:border-l md:pl-8",
        className
      )}
      {...props}
    />
  )
}

interface InstallationTabsProps {
  cliCommand?: string
  manualSteps?: Array<{
    title: string
    description?: string
    code?: string
    command?: string
  }>
  className?: string
}

function InstallationTabs({ cliCommand, manualSteps, className }: InstallationTabsProps) {
  const [activeTab, setActiveTab] = useState<InstallationType>("cli")
  const [activeManager, setActiveManager] = useState<PackageManager>("npm")
  const [copied, setCopied] = useState(false)
  
  const currentCommand = cliCommand ? getCommandForManager(cliCommand, activeManager) : ""
  
  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(currentCommand)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error("Failed to copy:", err)
    }
  }
  
  return (
    <div className={cn("rounded-lg border border-border bg-card overflow-hidden", className)}>
      {/* Main Tabs - CLI vs Manual */}
      <div className="flex items-center border-b border-border bg-muted/50 px-2">
        <button
          onClick={() => setActiveTab("cli")}
          className={cn(
            "relative px-4 py-2 text-sm font-medium transition-colors",
            "hover:text-foreground focus-visible:outline-none",
            activeTab === "cli"
              ? "text-foreground"
              : "text-muted-foreground"
          )}
        >
          {activeTab === "cli" && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
          )}
          CLI
        </button>
        <button
          onClick={() => setActiveTab("manual")}
          className={cn(
            "relative px-4 py-2 text-sm font-medium transition-colors",
            "hover:text-foreground focus-visible:outline-none",
            activeTab === "manual"
              ? "text-foreground"
              : "text-muted-foreground"
          )}
        >
          {activeTab === "manual" && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
          )}
          Manual
        </button>
      </div>
      
      {/* Content Area */}
      <div className="p-4">
        {activeTab === "cli" && cliCommand && (
          <div>
            {/* Package Manager Sub-tabs */}
            <div className="mb-3 flex items-center gap-1 border-b border-border pb-2">
              {packageManagers.map((manager) => (
                <button
                  key={manager.name}
                  onClick={() => setActiveManager(manager.name)}
                  className={cn(
                    "px-2 py-1 text-xs font-medium transition-colors",
                    "hover:text-foreground focus-visible:outline-none",
                    activeManager === manager.name
                      ? "text-foreground"
                      : "text-muted-foreground"
                  )}
                >
                  {manager.label}
                </button>
              ))}
              
              {/* Copy Button */}
              <button
                onClick={copyToClipboard}
                className={cn(
                  "ml-auto flex items-center gap-1.5 rounded-md p-2 text-xs font-medium transition-colors",
                  "hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  copied && "text-green-600 dark:text-green-400"
                )}
                aria-label={copied ? "Copied!" : "Copy to clipboard"}
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
            
            {/* Command Display */}
            <div className="relative rounded-md bg-muted p-4">
              <pre className="overflow-x-auto text-sm">
                <code className="font-mono text-foreground">{currentCommand}</code>
              </pre>
            </div>
          </div>
        )}
        
        {activeTab === "manual" && manualSteps && (
          <Steps>
            {manualSteps.map((step, index) => (
              <div key={index} className="space-y-3">
                <Step>{step.title}</Step>
                {step.description && (
                  <p className="text-sm text-muted-foreground">{step.description}</p>
                )}
                {step.command && (
                  <div className="rounded-md border border-border bg-muted p-4">
                    <pre className="overflow-x-auto text-sm">
                      <code className="font-mono text-foreground">{step.command}</code>
                    </pre>
                  </div>
                )}
                {step.code && (
                  <div className="rounded-md border border-border bg-muted p-4">
                    <pre className="overflow-x-auto text-sm">
                      <code className="font-mono text-foreground">{step.code}</code>
                    </pre>
                  </div>
                )}
              </div>
            ))}
          </Steps>
        )}
      </div>
    </div>
  )
}

// Keep the old PackageManagerTabs for backward compatibility
function PackageManagerTabs({ command, className }: PackageManagerTabsProps) {
  const [activeManager, setActiveManager] = useState<PackageManager>("npm")
  const [copied, setCopied] = useState(false)
  
  const currentCommand = getCommandForManager(command, activeManager)
  
  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(currentCommand)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error("Failed to copy:", err)
    }
  }
  
  return (
    <div className={cn("rounded-lg border border-border bg-card overflow-hidden", className)}>
      {/* Tabs Header */}
      <div className="flex items-center justify-between border-b border-border bg-muted/50 px-2">
        <div className="flex items-center gap-1">
          {packageManagers.map((manager) => (
            <button
              key={manager.name}
              onClick={() => setActiveManager(manager.name)}
              className={cn(
                "relative px-3 py-2 text-sm font-medium transition-colors",
                "hover:text-foreground focus-visible:outline-none",
                activeManager === manager.name
                  ? "text-foreground"
                  : "text-muted-foreground"
              )}
            >
              {activeManager === manager.name && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
              )}
              {manager.label}
            </button>
          ))}
        </div>
        
        {/* Copy Button */}
        <button
          onClick={copyToClipboard}
          className={cn(
            "flex items-center gap-1.5 rounded-md p-2 text-xs font-medium transition-colors",
            "hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            copied && "text-green-600 dark:text-green-400"
          )}
          aria-label={copied ? "Copied!" : "Copy to clipboard"}
        >
          {copied ? (
            <Check className="h-3.5 w-3.5" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
        </button>
      </div>
      
      {/* Code Display */}
      <div className="relative p-4">
        <pre className="overflow-x-auto p-4 text-sm">
          <code className="font-mono text-foreground">{currentCommand}</code>
        </pre>
      </div>
    </div>
  )
}

// Installation steps component
interface InstallationStepsProps {
  items: {
    title: string
    description?: string
    code?: string
    command?: string
  }[]
  className?: string
}

function InstallationSteps({ items, className }: InstallationStepsProps) {
  return (
    <div className={cn("space-y-6", className)}>
      {items.map((item, index) => (
        <div key={index} className="space-y-3">
          <div className="flex items-start gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
              {index + 1}
            </span>
            <div className="space-y-1">
              <h4 className="font-medium">{item.title}</h4>
              {item.description && (
                <p className="text-sm text-muted-foreground">{item.description}</p>
              )}
            </div>
          </div>
          
          {item.command && (
            <div className="ml-9">
              <PackageManagerTabs command={item.command} />
            </div>
          )}
          
          {item.code && (
            <div className="ml-9">
              <div className="rounded-lg border border-border bg-card overflow-hidden">
                <pre className="overflow-x-auto p-4 text-sm">
                  <code className="font-mono text-foreground">{item.code}</code>
                </pre>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export { PackageManagerTabs, InstallationSteps, InstallationTabs, Step, Steps }
