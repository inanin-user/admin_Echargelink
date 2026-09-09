import { AiOutlineHome, AiOutlineDollar, AiOutlineStar } from "react-icons/ai";
import { BiCategory, BiCustomize, BiTransfer } from "react-icons/bi";
import {
  IoSettingsOutline,
  IoBagHandleOutline,
  IoReceiptOutline,
  IoNewspaperOutline,
  IoFootstepsOutline,
} from "react-icons/io5";
import {
  MdInventory,
  MdStorefront,
  MdOutlineManageAccounts,
  MdOutlineInventory,
  MdWorkOutline,
  MdLabelOutline,
  MdOutlineRememberMe,
  MdOutlineFooter,
} from "react-icons/md";
import { TbMoneybag, TbShoe, TbTruckDelivery } from "react-icons/tb";
import { LiaFileInvoiceDollarSolid } from "react-icons/lia";
import { FaUserTie, FaRegUser, FaRegMessage } from "react-icons/fa6";
import { CiDeliveryTruck, CiHardDrive } from "react-icons/ci";
import { IoIosNotificationsOutline } from "react-icons/io";
import { LuWarehouse } from "react-icons/lu";
import { FaUsers } from "react-icons/fa";
import { GrStakeholder } from "react-icons/gr";
import { PiInvoice } from "react-icons/pi";
import { GiHumanTarget } from "react-icons/gi";
import {
  BsCalendar2Date,
  BsCashCoin,
  BsEnvelopePaper,
  BsPeople,
  BsPersonFill,
  BsPersonLinesFill,
} from "react-icons/bs";
import { TfiLayoutSlider } from "react-icons/tfi";
import { RiContactsLine } from "react-icons/ri";
import { MdBusinessCenter } from "react-icons/md";
import { RxSection } from "react-icons/rx";

const iconStyle = "relative size-6";
export const sidebarLinks = [
  {
    imgURL: <AiOutlineHome className="relative size-6" />,
    route: "/product",
    label: "Home",
  },
  {
    imgURL: <GrStakeholder className="relative size-6" />,
    route: "/stakeholders",
    label: "Stakeholders",
  },
  // {
  //   imgURL: <GrStakeholder className="relative size-6" />,
  //   label: "Stakeholders",
  //   isGroup: true,
  //   children: [
  //     {
  //       imgURL: <GiHumanTarget className="relative size-6" />,
  //       route: "/prospects",
  //       label: "Prospects",
  //     },
  //     {
  //       imgURL: <FaRegUser className="relative size-6" />,
  //       route: "/customers",
  //       label: "Customers",
  //     },
  //     {
  //       imgURL: <CiDeliveryTruck className="relative size-6" />,
  //       route: "/suppliers",
  //       label: "Suppliers",
  //     },
  //     {
  //       imgURL: <BsPeople className="relative size-6" />,
  //       route: "/members",
  //       label: "Members",
  //     },
  //   ],
  // },
  {
    imgURL: <AiOutlineDollar className="relative size-6" />,
    label: "Sales",
    isGroup: true,
    children: [
      {
        imgURL: <IoBagHandleOutline className="relative size-6" />,
        route: "/orders",
        label: "Orders",
      },
      {
        imgURL: <BsCashCoin className={iconStyle} />,
        route: "/cash",
        label: "Cash Sales",
      },
    ],
  },
  {
    imgURL: <TbTruckDelivery className="relative size-6" />,
    route: "/deliverynote",
    label: "Delivery Note",
  },
  {
    imgURL: <PiInvoice className="relative size-6" />,
    route: "/invoices",
    label: "Invoices",
  },
  {
    imgURL: <IoReceiptOutline className="relative size-6" />,
    route: "/receipt",
    label: "Receipt",
  },
  {
    imgURL: <MdStorefront className="relative size-6" />,
    label: "Store",
    isGroup: true,
    children: [
      {
        imgURL: <TbShoe className="relative size-6" />,
        route: "/product",
        label: "Products",
      },
      {
        imgURL: <AiOutlineStar className="relative size-6" />,
        route: "/product/homepage-featured",
        label: "Homepage Featured",
      },
      {
        imgURL: <MdInventory className="relative size-6" />,
        route: "/inventory",
        label: "Inventory",
      },
      {
        imgURL: <BiCategory className="relative size-6" />,
        route: "/category",
        label: "Category",
      },
      {
        imgURL: <MdOutlineInventory className="relative size-6" />,
        route: "/stocktake",
        label: "Stock Take",
      },
    ],
  },
  {
    imgURL: <MdOutlineManageAccounts className="relative size-6" />,
    route: "/accounts",
    label: "Manage Accounts",
  },
  {
    imgURL: <IoIosNotificationsOutline className="relative size-6" />,
    route: "/notifications",
    label: "Notifications",
  },
  // {
  //   imgURL: <GrDocumentText className="relative size-6" />,
  //   route: "/logs",
  //   label: "Logs",
  // },
  {
    imgURL: <MdOutlineInventory className="relative size-6" />,
    route: "/inventory-in-out",
    label: "Inventory In / Out",
  },
  {
    imgURL: <IoNewspaperOutline className="relative size-6" />,
    route: "/newsletter",
    label: "Newsletter",
  },
  {
    imgURL: <IoSettingsOutline className="relative size-6" />,
    route: "/settings",
    label: "Settings",
  },
  {
    imgURL: <BiCustomize className="relative size-6" />,
    label: "Customize",
    isGroup: true,
    children: [
      {
        imgURL: <MdBusinessCenter className={iconStyle} />,
        route: "/customize/company",
        label: "Company Info",
      },
      {
        imgURL: <TfiLayoutSlider className={iconStyle} />,
        route: "/customize/slider",
        label: "Slider",
      },
      {
        imgURL: <FaRegMessage className={iconStyle} />,
        route: "/customize/about-us",
        label: "About Us",
      },
      {
        imgURL: <RiContactsLine className={iconStyle} />,
        route: "/customize/contact",
        label: "Contact",
      },
      {
        imgURL: <RxSection className={iconStyle} />,
        route: "/customize/footer",
        label: "Footer",
      },
    ],
  },
];
