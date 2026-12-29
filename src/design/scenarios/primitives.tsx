import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import {
  CopyIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  Trash2Icon,
} from "lucide-react"
import { useState } from "react"
import { Specimen, Specimens } from "../specimens"
import type { ComponentEntry } from "../types"

const buttonVariantNames = [
  "default",
  "outline",
  "secondary",
  "ghost",
  "destructive",
  "link",
] as const

function ButtonVariants() {
  return (
    <Specimens>
      {buttonVariantNames.map((variant) => (
        <Specimen key={variant} label={variant}>
          <Button variant={variant}>Save</Button>
          <Button variant={variant}>
            <PlusIcon /> Add tag
          </Button>
          <Button variant={variant} disabled>
            Disabled
          </Button>
          <Button variant={variant} aria-expanded>
            Expanded
          </Button>
          <Button variant={variant} aria-invalid>
            Invalid
          </Button>
        </Specimen>
      ))}
    </Specimens>
  )
}

function ButtonSizes() {
  return (
    <Specimens>
      <Specimen label="Text: xs, sm, default, lg">
        {(["xs", "sm", "default", "lg"] as const).map((size) => (
          <Button key={size} size={size}>
            <PlusIcon /> Add tag
          </Button>
        ))}
      </Specimen>
      <Specimen label="Icon: icon-xs, icon-sm, icon, icon-lg">
        {(["icon-xs", "icon-sm", "icon", "icon-lg"] as const).map((size) => (
          <Button key={size} size={size} variant="outline" aria-label="Add tag">
            <PlusIcon />
          </Button>
        ))}
      </Specimen>
    </Specimens>
  )
}

function Avatars() {
  return (
    <Specimens>
      <Specimen label="Sizes: sm, default, lg">
        {(["sm", "default", "lg"] as const).map((size) => (
          <Avatar key={size} size={size}>
            <AvatarFallback>R</AvatarFallback>
          </Avatar>
        ))}
      </Specimen>
      <Specimen label="Image">
        <Avatar>
          <AvatarImage src="/icon128.png" alt="Savory" />
          <AvatarFallback>S</AvatarFallback>
        </Avatar>
      </Specimen>
      <Specimen label="Badge">
        <Avatar size="lg">
          <AvatarFallback>R</AvatarFallback>
          <AvatarBadge />
        </Avatar>
      </Specimen>
      <Specimen label="Group">
        <AvatarGroup>
          {["R", "S", "T"].map((letter) => (
            <Avatar key={letter}>
              <AvatarFallback>{letter}</AvatarFallback>
            </Avatar>
          ))}
          <AvatarGroupCount>+4</AvatarGroupCount>
        </AvatarGroup>
      </Specimen>
    </Specimens>
  )
}

function Inputs() {
  return (
    <div className="grid max-w-sm gap-6">
      <Input aria-label="Empty" placeholder="Placeholder" />
      <Input aria-label="Filled" defaultValue="Some text" />
      <Input aria-label="Disabled" defaultValue="Disabled" disabled />
      <Input aria-label="Invalid" defaultValue="Invalid" aria-invalid />
      <Input aria-label="File" type="file" />
    </div>
  )
}

function Textareas() {
  return (
    <div className="grid max-w-sm gap-6">
      <Textarea aria-label="Empty" placeholder="Placeholder" />
      <Textarea
        aria-label="Filled"
        defaultValue={"Grows with its text.\n\nLike\nthis."}
      />
      <Textarea aria-label="Disabled" defaultValue="Disabled" disabled />
      <Textarea aria-label="Invalid" defaultValue="Invalid" aria-invalid />
    </div>
  )
}

function InputGroups() {
  return (
    <div className="grid max-w-sm gap-6">
      <InputGroup>
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupInput aria-label="Search" placeholder="Search" />
        <InputGroupAddon align="inline-end">
          <Kbd>⌘K</Kbd>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupAddon>
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput aria-label="Site" defaultValue="typeguide.example" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="icon-xs" aria-label="Copy">
            <CopyIcon />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupTextarea aria-label="Note" placeholder="Add a note" />
        <InputGroupAddon align="block-end">
          <InputGroupText>0 of 200</InputGroupText>
          <InputGroupButton variant="default" size="sm" className="ml-auto">
            Save
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput aria-label="Invalid" defaultValue="Oops" aria-invalid />
      </InputGroup>
      <InputGroup data-disabled="true">
        <InputGroupInput aria-label="Disabled" defaultValue="Disabled" disabled />
      </InputGroup>
    </div>
  )
}

function Labels() {
  return (
    <div className="grid max-w-sm gap-6">
      <div className="grid gap-2">
        <Label htmlFor="name">Name</Label>
        <Input id="name" defaultValue="Robin" />
      </div>
      <div className="group grid gap-2" data-disabled="true">
        <Label htmlFor="email">Disabled</Label>
        <Input id="email" defaultValue="robin@example.com" disabled />
      </div>
    </div>
  )
}

function Kbds() {
  return (
    <Specimens>
      <Specimen label="Single">
        <Kbd>K</Kbd>
        <Kbd>⌘K</Kbd>
        <Kbd>Esc</Kbd>
      </Specimen>
      <Specimen label="Group">
        <KbdGroup>
          <Kbd>⌘</Kbd>
          <Kbd>Shift</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </Specimen>
    </Specimens>
  )
}

function Skeletons() {
  return (
    <div className="flex max-w-sm items-center gap-3">
      <Skeleton className="size-10 rounded-full" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-2/5" />
      </div>
    </div>
  )
}

const fruits = ["Apple", "Banana", "Blueberry", "Cherry", "Mango", "Pear"]

function SingleCombobox() {
  return (
    <Combobox items={fruits}>
      <ComboboxInput
        aria-label="Fruit"
        placeholder="Pick a fruit"
        showClear
        className="w-64"
      />
      <ComboboxContent>
        <ComboboxEmpty>No fruit found.</ComboboxEmpty>
        <ComboboxList>
          {(fruit: string) => (
            <ComboboxItem key={fruit} value={fruit}>
              {fruit}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}

function MultipleCombobox() {
  const anchor = useComboboxAnchor()
  return (
    <Combobox items={fruits} multiple defaultValue={["Apple", "Mango"]}>
      <ComboboxChips ref={anchor} className="w-72">
        <ComboboxValue>
          {(values: string[]) => (
            <>
              {values.map((fruit) => (
                <ComboboxChip key={fruit} aria-label={fruit}>
                  {fruit}
                </ComboboxChip>
              ))}
              <ComboboxChipsInput
                aria-label="Fruits"
                placeholder="Add a fruit"
              />
            </>
          )}
        </ComboboxValue>
      </ComboboxChips>
      <ComboboxContent anchor={anchor}>
        <ComboboxEmpty>No fruit found.</ComboboxEmpty>
        <ComboboxList>
          {(fruit: string) => (
            <ComboboxItem key={fruit} value={fruit}>
              {fruit}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}

function BasicPopover() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>
        Open popover
      </PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>Rename tag</PopoverTitle>
          <PopoverDescription>
            This changes the tag on all bookmarks.
          </PopoverDescription>
        </PopoverHeader>
        <Input aria-label="Name" defaultValue="typography" />
      </PopoverContent>
    </Popover>
  )
}

function FullDropdownMenu() {
  const [theme, setTheme] = useState("system")
  const [showDates, setShowDates] = useState(true)
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>
        Open menu
      </DropdownMenuTrigger>
      <DropdownMenuContent className="min-w-52">
        <DropdownMenuItem>
          <PencilIcon /> Edit
          <DropdownMenuShortcut>⌘E</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem disabled>
          <CopyIcon /> Disabled
        </DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>Archive</DropdownMenuItem>
            <DropdownMenuItem>Export</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem
          checked={showDates}
          onCheckedChange={setShowDates}
        >
          Show dates
        </DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>Theme</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={theme} onValueChange={setTheme}>
            <DropdownMenuRadioItem value="system">System</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="light">Light</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">
          <Trash2Icon /> Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function BasicAlertDialog({
  size,
  hasMedia = false,
}: {
  size?: "default" | "sm"
  hasMedia?: boolean
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="outline" />}>
        Open dialog
      </AlertDialogTrigger>
      <AlertDialogContent size={size}>
        <AlertDialogHeader>
          {hasMedia && (
            <AlertDialogMedia>
              <Trash2Icon />
            </AlertDialogMedia>
          )}
          <AlertDialogTitle>Delete this tag?</AlertDialogTitle>
          <AlertDialogDescription>
            It will be removed from all of your bookmarks.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive">Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function BasicDrawer() {
  return (
    <Drawer>
      <DrawerTrigger render={<Button variant="outline" />}>
        Open drawer
      </DrawerTrigger>
      <DrawerContent>
        <div className="grid gap-1.5 px-6 pt-3 pb-6">
          <DrawerTitle>Swipe down to close</DrawerTitle>
          <DrawerDescription>
            The panel stays attached to the bottom of the screen.
          </DrawerDescription>
          <DrawerClose
            render={<Button variant="secondary" className="mt-4 h-12" />}
          >
            Close
          </DrawerClose>
        </div>
      </DrawerContent>
    </Drawer>
  )
}

const toastTypes = ["success", "info", "warning", "error", "loading"]

function showToast(type?: string) {
  toast.add({
    type,
    title: type ? `This is a ${type} toast` : "This is a toast",
    description: "With a second line of text.",
    timeout: 0,
  })
}

function Toasts() {
  return (
    <div className="flex flex-wrap gap-3">
      <Button variant="outline" onClick={() => showToast()}>
        Show plain
      </Button>
      {toastTypes.map((type) => (
        <Button key={type} variant="outline" onClick={() => showToast(type)}>
          Show {type}
        </Button>
      ))}
      <Button
        variant="outline"
        onClick={() =>
          toast.add({
            title: "Bookmark deleted",
            actionProps: { children: "Undo" },
            timeout: 0,
          })
        }
      >
        Show with action
      </Button>
    </div>
  )
}

export const primitives: ComponentEntry[] = [
  {
    id: "alert-dialog",
    name: "Alert dialog",
    group: "Primitives",
    source: "src/components/ui/alert-dialog.tsx",
    scenarios: [
      {
        id: "default",
        name: "Default",
        render: () => <BasicAlertDialog />,
        play: (ui) => ui.click("Open dialog"),
      },
      {
        id: "small",
        name: "Small",
        render: () => <BasicAlertDialog size="sm" />,
        play: (ui) => ui.click("Open dialog"),
      },
      {
        id: "with-icon",
        name: "With icon",
        render: () => <BasicAlertDialog hasMedia />,
        play: (ui) => ui.click("Open dialog"),
      },
    ],
  },
  {
    id: "avatar",
    name: "Avatar",
    group: "Primitives",
    source: "src/components/ui/avatar.tsx",
    scenarios: [{ id: "all", name: "All", render: Avatars }],
  },
  {
    id: "button",
    name: "Button",
    group: "Primitives",
    source: "src/components/ui/button.tsx",
    scenarios: [
      { id: "variants", name: "Variants", render: ButtonVariants },
      { id: "sizes", name: "Sizes", render: ButtonSizes },
    ],
  },
  {
    id: "combobox",
    name: "Combobox",
    group: "Primitives",
    source: "src/components/ui/combobox.tsx",
    scenarios: [
      {
        id: "single",
        name: "Single value",
        render: SingleCombobox,
        play: async (ui) => {
          await ui.click("Fruit")
          await ui.type("Fruit", "b")
        },
      },
      {
        id: "multiple",
        name: "Multiple values",
        render: MultipleCombobox,
        play: async (ui) => {
          await ui.click("Fruits")
          await ui.type("Fruits", "b")
        },
      },
      {
        id: "no-results",
        name: "No results",
        render: SingleCombobox,
        play: async (ui) => {
          await ui.click("Fruit")
          await ui.type("Fruit", "xyz")
        },
      },
    ],
  },
  {
    id: "drawer",
    name: "Drawer",
    group: "Primitives",
    source: "src/components/ui/drawer.tsx",
    scenarios: [
      {
        id: "default",
        name: "Default",
        viewport: "phone",
        render: BasicDrawer,
        play: (ui) => ui.click("Open drawer"),
      },
    ],
  },
  {
    id: "dropdown-menu",
    name: "Dropdown menu",
    group: "Primitives",
    source: "src/components/ui/dropdown-menu.tsx",
    scenarios: [
      {
        id: "default",
        name: "Default",
        render: FullDropdownMenu,
        play: (ui) => ui.click("Open menu"),
      },
    ],
  },
  {
    id: "input",
    name: "Input",
    group: "Primitives",
    source: "src/components/ui/input.tsx",
    scenarios: [{ id: "states", name: "States", render: Inputs }],
  },
  {
    id: "input-group",
    name: "Input group",
    group: "Primitives",
    source: "src/components/ui/input-group.tsx",
    scenarios: [{ id: "all", name: "All", render: InputGroups }],
  },
  {
    id: "kbd",
    name: "Kbd",
    group: "Primitives",
    source: "src/components/ui/kbd.tsx",
    scenarios: [{ id: "all", name: "All", render: Kbds }],
  },
  {
    id: "label",
    name: "Label",
    group: "Primitives",
    source: "src/components/ui/label.tsx",
    scenarios: [{ id: "states", name: "States", render: Labels }],
  },
  {
    id: "popover",
    name: "Popover",
    group: "Primitives",
    source: "src/components/ui/popover.tsx",
    scenarios: [
      {
        id: "default",
        name: "Default",
        render: BasicPopover,
        play: (ui) => ui.click("Open popover"),
      },
    ],
  },
  {
    id: "skeleton",
    name: "Skeleton",
    group: "Primitives",
    source: "src/components/ui/skeleton.tsx",
    scenarios: [{ id: "default", name: "Default", render: Skeletons }],
  },
  {
    id: "textarea",
    name: "Textarea",
    group: "Primitives",
    source: "src/components/ui/textarea.tsx",
    scenarios: [{ id: "states", name: "States", render: Textareas }],
  },
  {
    id: "toast",
    name: "Toast",
    group: "Primitives",
    source: "src/components/ui/toast.tsx",
    scenarios: [
      ...toastTypes.map((type) => ({
        id: type,
        name: type.charAt(0).toUpperCase() + type.slice(1),
        render: Toasts,
        play: async () => showToast(type),
      })),
      {
        id: "stacked",
        name: "Stacked",
        note: "Hover over the toasts to spread them out.",
        render: Toasts,
        play: async (ui) => {
          for (const type of ["info", "error", "success"]) {
            showToast(type)
            await ui.wait(200)
          }
        },
      },
      {
        id: "with-action",
        name: "With action",
        render: Toasts,
        play: (ui) => ui.click("Show with action"),
      },
    ],
  },
]
