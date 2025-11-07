--
-- PostgreSQL database dump
--

\restrict KsvI0KGbI9ocmjngXbrwHOsW2TR3FRO5K2rbISZkDxIO67h4GQ0hTbQYuYV0Jhn

-- Dumped from database version 17.6 (Ubuntu 17.6-0ubuntu0.25.04.1)
-- Dumped by pg_dump version 17.6 (Ubuntu 17.6-0ubuntu0.25.04.1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: webe_db_user
--

-- *not* creating schema, since initdb creates it


ALTER SCHEMA public OWNER TO webe_db_user;

--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: webe_db_user
--

COMMENT ON SCHEMA public IS '';


--
-- Name: UserRole; Type: TYPE; Schema: public; Owner: webe_db_user
--

CREATE TYPE public."UserRole" AS ENUM (
    'USER',
    'ADMIN',
    'MODERATOR'
);


ALTER TYPE public."UserRole" OWNER TO webe_db_user;

--
-- Name: agreement_status; Type: TYPE; Schema: public; Owner: webe_db_user
--

CREATE TYPE public.agreement_status AS ENUM (
    'PENDING_SIGNATURES',
    'ACTIVE',
    'COMPLETED',
    'DISPUTED',
    'CANCELLED'
);


ALTER TYPE public.agreement_status OWNER TO webe_db_user;

--
-- Name: listing_status; Type: TYPE; Schema: public; Owner: webe_db_user
--

CREATE TYPE public.listing_status AS ENUM (
    'AVAILABLE',
    'UNAVAILABLE',
    'PENDING_SWAP',
    'SWAPPED',
    'DRAFT',
    'EXPIRED',
    'ARCHIVED'
);


ALTER TYPE public.listing_status OWNER TO webe_db_user;

--
-- Name: notification_type; Type: TYPE; Schema: public; Owner: webe_db_user
--

CREATE TYPE public.notification_type AS ENUM (
    'SWAP_REQUEST',
    'SWAP_ACCEPTED',
    'SWAP_REJECTED',
    'MESSAGE',
    'REVIEW_RECEIVED',
    'SYSTEM'
);


ALTER TYPE public.notification_type OWNER TO webe_db_user;

--
-- Name: swap_request_status; Type: TYPE; Schema: public; Owner: webe_db_user
--

CREATE TYPE public.swap_request_status AS ENUM (
    'PENDING',
    'ACCEPTED',
    'REJECTED',
    'CANCELLED',
    'EXPIRED'
);


ALTER TYPE public.swap_request_status OWNER TO webe_db_user;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: _prisma_migrations; Type: TABLE; Schema: public; Owner: webe_db_user
--

CREATE TABLE public._prisma_migrations (
    id character varying(36) NOT NULL,
    checksum character varying(64) NOT NULL,
    finished_at timestamp with time zone,
    migration_name character varying(255) NOT NULL,
    logs text,
    rolled_back_at timestamp with time zone,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    applied_steps_count integer DEFAULT 0 NOT NULL
);


ALTER TABLE public._prisma_migrations OWNER TO webe_db_user;

--
-- Name: amenities; Type: TABLE; Schema: public; Owner: webe_db_user
--

CREATE TABLE public.amenities (
    name character varying(100) NOT NULL,
    icon character varying(50) DEFAULT 'pi pi-question'::character varying NOT NULL,
    id uuid DEFAULT gen_random_uuid() NOT NULL
);


ALTER TABLE public.amenities OWNER TO webe_db_user;

--
-- Name: apartment_types; Type: TABLE; Schema: public; Owner: webe_db_user
--

CREATE TABLE public.apartment_types (
    id integer NOT NULL,
    type_name character varying(50) NOT NULL
);


ALTER TABLE public.apartment_types OWNER TO webe_db_user;

--
-- Name: apartment_types_id_seq; Type: SEQUENCE; Schema: public; Owner: webe_db_user
--

CREATE SEQUENCE public.apartment_types_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.apartment_types_id_seq OWNER TO webe_db_user;

--
-- Name: apartment_types_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: webe_db_user
--

ALTER SEQUENCE public.apartment_types_id_seq OWNED BY public.apartment_types.id;


--
-- Name: availabilities; Type: TABLE; Schema: public; Owner: webe_db_user
--

CREATE TABLE public.availabilities (
    availability_id uuid DEFAULT gen_random_uuid() NOT NULL,
    listing_id uuid NOT NULL,
    start_date date NOT NULL,
    end_date date NOT NULL,
    is_available boolean NOT NULL
);


ALTER TABLE public.availabilities OWNER TO webe_db_user;

--
-- Name: house_rules; Type: TABLE; Schema: public; Owner: webe_db_user
--

CREATE TABLE public.house_rules (
    id integer NOT NULL,
    rule_text character varying(100) NOT NULL,
    strictness_level character varying(20) DEFAULT 'Moderate'::character varying,
    category character varying(30) DEFAULT 'General'::character varying
);


ALTER TABLE public.house_rules OWNER TO webe_db_user;

--
-- Name: house_rules_id_seq; Type: SEQUENCE; Schema: public; Owner: webe_db_user
--

CREATE SEQUENCE public.house_rules_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.house_rules_id_seq OWNER TO webe_db_user;

--
-- Name: house_rules_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: webe_db_user
--

ALTER SEQUENCE public.house_rules_id_seq OWNED BY public.house_rules.id;


--
-- Name: listing_amenities; Type: TABLE; Schema: public; Owner: webe_db_user
--

CREATE TABLE public.listing_amenities (
    listing_id uuid NOT NULL,
    amenity_id uuid NOT NULL
);


ALTER TABLE public.listing_amenities OWNER TO webe_db_user;

--
-- Name: listing_photos; Type: TABLE; Schema: public; Owner: webe_db_user
--

CREATE TABLE public.listing_photos (
    photo_id uuid DEFAULT gen_random_uuid() NOT NULL,
    listing_id uuid NOT NULL,
    url character varying(255) NOT NULL,
    is_primary boolean DEFAULT false,
    uploaded_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.listing_photos OWNER TO webe_db_user;

--
-- Name: listing_preferred_amenities; Type: TABLE; Schema: public; Owner: webe_db_user
--

CREATE TABLE public.listing_preferred_amenities (
    listing_id uuid NOT NULL,
    id uuid NOT NULL
);


ALTER TABLE public.listing_preferred_amenities OWNER TO webe_db_user;

--
-- Name: listing_preferred_apartment_types; Type: TABLE; Schema: public; Owner: webe_db_user
--

CREATE TABLE public.listing_preferred_apartment_types (
    listing_id uuid NOT NULL,
    id integer NOT NULL
);


ALTER TABLE public.listing_preferred_apartment_types OWNER TO webe_db_user;

--
-- Name: listing_preferred_house_rules; Type: TABLE; Schema: public; Owner: webe_db_user
--

CREATE TABLE public.listing_preferred_house_rules (
    listing_id uuid NOT NULL,
    id integer NOT NULL
);


ALTER TABLE public.listing_preferred_house_rules OWNER TO webe_db_user;

--
-- Name: listing_preferred_states; Type: TABLE; Schema: public; Owner: webe_db_user
--

CREATE TABLE public.listing_preferred_states (
    listing_id uuid NOT NULL,
    id integer NOT NULL
);


ALTER TABLE public.listing_preferred_states OWNER TO webe_db_user;

--
-- Name: listings; Type: TABLE; Schema: public; Owner: webe_db_user
--

CREATE TABLE public.listings (
    listing_id uuid DEFAULT gen_random_uuid() NOT NULL,
    owner_id uuid NOT NULL,
    address character varying(255) NOT NULL,
    city character varying(100) NOT NULL,
    state character varying(100) NOT NULL,
    house_rules text,
    status public.listing_status DEFAULT 'AVAILABLE'::public.listing_status NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    description text,
    property_type character varying(50) NOT NULL,
    max_guests integer DEFAULT 1 NOT NULL,
    bedrooms integer DEFAULT 1 NOT NULL,
    bathrooms integer DEFAULT 1.0 NOT NULL,
    zip_code character varying(20),
    title character varying(255) DEFAULT 'Untitled'::character varying NOT NULL
);


ALTER TABLE public.listings OWNER TO webe_db_user;

--
-- Name: messages; Type: TABLE; Schema: public; Owner: webe_db_user
--

CREATE TABLE public.messages (
    message_id uuid DEFAULT gen_random_uuid() NOT NULL,
    sender_id uuid NOT NULL,
    receiver_id uuid NOT NULL,
    swap_id uuid,
    content text NOT NULL,
    is_read boolean DEFAULT false,
    sent_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    read_at timestamp with time zone
);


ALTER TABLE public.messages OWNER TO webe_db_user;

--
-- Name: notifications; Type: TABLE; Schema: public; Owner: webe_db_user
--

CREATE TABLE public.notifications (
    notification_id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    type public.notification_type NOT NULL,
    content text NOT NULL,
    is_read boolean DEFAULT false,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    swap_request_id uuid,
    listing_id uuid,
    message_id uuid,
    agreement_id uuid,
    is_delivered boolean DEFAULT false,
    delivered_at timestamp without time zone,
    icon text NOT NULL,
    title text NOT NULL
);


ALTER TABLE public.notifications OWNER TO webe_db_user;

--
-- Name: otps; Type: TABLE; Schema: public; Owner: webe_db_user
--

CREATE TABLE public.otps (
    otp_id uuid DEFAULT gen_random_uuid() NOT NULL,
    code_hash character varying(255) NOT NULL,
    user_id uuid NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    verified_at timestamp with time zone,
    purpose character varying(50)
);


ALTER TABLE public.otps OWNER TO webe_db_user;

--
-- Name: reports; Type: TABLE; Schema: public; Owner: webe_db_user
--

CREATE TABLE public.reports (
    report_id uuid DEFAULT gen_random_uuid() NOT NULL,
    reporter_id uuid NOT NULL,
    reported_user_id uuid,
    reported_listing_id uuid,
    reason text NOT NULL,
    status character varying(50) NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    resolved_at timestamp with time zone
);


ALTER TABLE public.reports OWNER TO webe_db_user;

--
-- Name: reviews; Type: TABLE; Schema: public; Owner: webe_db_user
--

CREATE TABLE public.reviews (
    review_id uuid DEFAULT gen_random_uuid() NOT NULL,
    swap_id uuid NOT NULL,
    reviewer_id uuid NOT NULL,
    reviewee_id uuid NOT NULL,
    listing_id uuid NOT NULL,
    rating integer NOT NULL,
    cleanliness integer,
    accuracy integer,
    communication integer,
    comments text,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.reviews OWNER TO webe_db_user;

--
-- Name: sessions; Type: TABLE; Schema: public; Owner: webe_db_user
--

CREATE TABLE public.sessions (
    session_id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    user_agent text,
    browser_name text,
    browser_version text,
    os_name text,
    os_version text,
    device_vendor text,
    device_model text,
    device_type text,
    ip_address inet,
    refresh_token_hash text,
    active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    last_activity timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.sessions OWNER TO webe_db_user;

--
-- Name: states; Type: TABLE; Schema: public; Owner: webe_db_user
--

CREATE TABLE public.states (
    id integer NOT NULL,
    name character varying(50) NOT NULL
);


ALTER TABLE public.states OWNER TO webe_db_user;

--
-- Name: states_id_seq; Type: SEQUENCE; Schema: public; Owner: webe_db_user
--

CREATE SEQUENCE public.states_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.states_id_seq OWNER TO webe_db_user;

--
-- Name: states_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: webe_db_user
--

ALTER SEQUENCE public.states_id_seq OWNED BY public.states.id;


--
-- Name: swap_agreements; Type: TABLE; Schema: public; Owner: webe_db_user
--

CREATE TABLE public.swap_agreements (
    agreement_id uuid DEFAULT gen_random_uuid() NOT NULL,
    request_id uuid NOT NULL,
    terms text NOT NULL,
    requester_signature character varying(255),
    requestee_signature character varying(255),
    status public.agreement_status DEFAULT 'PENDING_SIGNATURES'::public.agreement_status NOT NULL,
    signed_at timestamp with time zone,
    deposit_amount numeric(10,2),
    deposit_status character varying(50),
    effective_from timestamp with time zone NOT NULL,
    effective_to timestamp with time zone NOT NULL,
    special_terms text,
    marked_completed_at timestamp with time zone
);


ALTER TABLE public.swap_agreements OWNER TO webe_db_user;

--
-- Name: swap_requests; Type: TABLE; Schema: public; Owner: webe_db_user
--

CREATE TABLE public.swap_requests (
    request_id uuid DEFAULT gen_random_uuid() NOT NULL,
    requester_id uuid NOT NULL,
    requested_listing_id uuid NOT NULL,
    requester_listing_id uuid NOT NULL,
    status public.swap_request_status NOT NULL,
    message text,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    start_date timestamp with time zone NOT NULL,
    end_date timestamp with time zone NOT NULL
);


ALTER TABLE public.swap_requests OWNER TO webe_db_user;

--
-- Name: users; Type: TABLE; Schema: public; Owner: webe_db_user
--

CREATE TABLE public.users (
    user_id uuid DEFAULT gen_random_uuid() NOT NULL,
    email character varying(255) NOT NULL,
    password character varying(255) NOT NULL,
    name character varying(100) NOT NULL,
    phone character varying(20),
    role public."UserRole" DEFAULT 'USER'::public."UserRole" NOT NULL,
    city character varying(100),
    state character varying(100),
    hashed_refresh_token character varying(255),
    bio text,
    profile_pic_url character varying(255),
    is_verified boolean DEFAULT false,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    username character varying(255) NOT NULL,
    id_type character varying(50),
    id_number character varying(50),
    address text,
    zip_code character varying(20),
    totp_secret character varying(255),
    is_2fa_enabled boolean DEFAULT false,
    is_active boolean DEFAULT true
);


ALTER TABLE public.users OWNER TO webe_db_user;

--
-- Name: zip_codes; Type: TABLE; Schema: public; Owner: webe_db_user
--

CREATE TABLE public.zip_codes (
    zip_code character varying(10) NOT NULL,
    latitude numeric(10,6) NOT NULL,
    longitude numeric(10,6) NOT NULL
);


ALTER TABLE public.zip_codes OWNER TO webe_db_user;

--
-- Name: apartment_types id; Type: DEFAULT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.apartment_types ALTER COLUMN id SET DEFAULT nextval('public.apartment_types_id_seq'::regclass);


--
-- Name: house_rules id; Type: DEFAULT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.house_rules ALTER COLUMN id SET DEFAULT nextval('public.house_rules_id_seq'::regclass);


--
-- Name: states id; Type: DEFAULT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.states ALTER COLUMN id SET DEFAULT nextval('public.states_id_seq'::regclass);


--
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: webe_db_user
--

COPY public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) FROM stdin;
\.


--
-- Data for Name: amenities; Type: TABLE DATA; Schema: public; Owner: webe_db_user
--

COPY public.amenities (name, icon, id) FROM stdin;
Balcony	pi pi-image	fa575485-5e5d-485f-8689-0e5c13dcc590
Garden	pi pi-leaf	e70d0c31-04dd-4807-aeac-e30117a5d489
Dryer	pi pi-refresh	dd7c9372-f1e8-4ffb-98f8-ce3f30f4c3fd
Dishwasher	pi pi-cog	6bca0aad-74a2-421d-b4c3-d4b2061efbbe
Elevator	pi pi-arrow-up	fb90dc3a-aa99-4710-adff-e7c4663a92bd
WiFi	pi pi-wifi	0a97f097-ffaf-4dac-a108-d9ce58786193
TV	pi pi-video	2e7e6ea3-0dc6-4a13-8d2e-e0d5f55af8b7
Kitchen	pi pi-compass	208d844a-3999-480a-87c3-43233aba7887
Washer	pi pi-refresh	d4dd6687-6315-4190-9e19-f56628a6427b
Parking	pi pi-car	13f886e3-ec10-4b13-9917-93ff17f997ad
Gym	pi pi-star	35b27bc5-d9a0-4611-83a3-3e73b2d63726
Security	pi pi-lock	8141a001-6866-49e2-9843-3fd4099b3b1b
Closet/Wardrobe	pi pi-folder	88ef89b1-49b8-4b22-b224-1055849eaf06
Air Conditioning	pi pi-sun	35b4e2d1-487f-45a5-a62c-68b9125330fc
Heating	pi pi-sun	8e004fa9-5be6-4c81-8329-6288f2a8c20f
Pool	pi pi-globe	4e11f974-907b-4c75-a6c3-d7e21597ce8d
Pet Friendly	pi pi-heart	e0e9a486-3ccd-4e06-997e-908254196ded
Workspace	pi pi-briefcase	7a2b4a23-e77c-4f96-8917-a41ef8a54820
Refrigerator	pi pi-snowflake	a65178c1-a81c-45d8-aa08-18f537bf11e7
Coffee Maker	pi pi-cog	5f0a8047-10dc-44bb-8a3c-5c1ebfaade34
\.


--
-- Data for Name: apartment_types; Type: TABLE DATA; Schema: public; Owner: webe_db_user
--

COPY public.apartment_types (id, type_name) FROM stdin;
1	Studio
2	1 Bedroom Apartment
3	2 Bedroom Apartment
4	3+ Bedroom Apartment
5	Condo
6	Townhouse
7	Detached House
8	Shared House
9	Tiny House
10	Loft
11	Duplex
12	Cabin
13	RV / Van
14	Basement Suite
\.


--
-- Data for Name: availabilities; Type: TABLE DATA; Schema: public; Owner: webe_db_user
--

COPY public.availabilities (availability_id, listing_id, start_date, end_date, is_available) FROM stdin;
791ff57e-9227-44dd-82a8-f2515403a2d2	a900225a-ad71-4621-83d7-649376ff1727	2025-09-17	2025-09-19	f
3b87cd86-a69b-4f1f-a728-34852e61b658	894774ef-54f0-4247-943c-0f643233031d	2025-09-22	2025-09-24	f
\.


--
-- Data for Name: house_rules; Type: TABLE DATA; Schema: public; Owner: webe_db_user
--

COPY public.house_rules (id, rule_text, strictness_level, category) FROM stdin;
1	No Smoking	Strict	Substance Policy
2	No Pets	Moderate	Pet Policy
3	Pets Allowed	Flexible	Pet Policy
4	No Loud Music	Flexible	Noise Policy
5	No Parties	Strict	Guest Policy
6	No Overnight Guests	Flexible	Guest Policy
7	Children Allowed	Flexible	Family Policy
8	No Children	Moderate	Family Policy
9	Shoes Off Indoors	Flexible	House Customs
10	Quiet Hours After 10PM	Flexible	Noise Policy
\.


--
-- Data for Name: listing_amenities; Type: TABLE DATA; Schema: public; Owner: webe_db_user
--

COPY public.listing_amenities (listing_id, amenity_id) FROM stdin;
a900225a-ad71-4621-83d7-649376ff1727	0a97f097-ffaf-4dac-a108-d9ce58786193
a900225a-ad71-4621-83d7-649376ff1727	8e004fa9-5be6-4c81-8329-6288f2a8c20f
894774ef-54f0-4247-943c-0f643233031d	a65178c1-a81c-45d8-aa08-18f537bf11e7
894774ef-54f0-4247-943c-0f643233031d	5f0a8047-10dc-44bb-8a3c-5c1ebfaade34
\.


--
-- Data for Name: listing_photos; Type: TABLE DATA; Schema: public; Owner: webe_db_user
--

COPY public.listing_photos (photo_id, listing_id, url, is_primary, uploaded_at) FROM stdin;
90c692ba-ed19-48c9-8d02-31ee7e0597cb	a900225a-ad71-4621-83d7-649376ff1727	https://api.wwebee.org/listings/c435318a-3397-4559-894e-974713532a94.jpg	t	2025-09-17 20:24:49.935+03
ffa83f5d-1940-4217-86a7-820c4ebfcaed	894774ef-54f0-4247-943c-0f643233031d	https://api.wwebee.org/listings/01ff94f4-2d1f-45fb-8604-0244e3a25bbf.jpeg	t	2025-09-17 20:24:56.124+03
\.


--
-- Data for Name: listing_preferred_amenities; Type: TABLE DATA; Schema: public; Owner: webe_db_user
--

COPY public.listing_preferred_amenities (listing_id, id) FROM stdin;
\.


--
-- Data for Name: listing_preferred_apartment_types; Type: TABLE DATA; Schema: public; Owner: webe_db_user
--

COPY public.listing_preferred_apartment_types (listing_id, id) FROM stdin;
\.


--
-- Data for Name: listing_preferred_house_rules; Type: TABLE DATA; Schema: public; Owner: webe_db_user
--

COPY public.listing_preferred_house_rules (listing_id, id) FROM stdin;
\.


--
-- Data for Name: listing_preferred_states; Type: TABLE DATA; Schema: public; Owner: webe_db_user
--

COPY public.listing_preferred_states (listing_id, id) FROM stdin;
\.


--
-- Data for Name: listings; Type: TABLE DATA; Schema: public; Owner: webe_db_user
--

COPY public.listings (listing_id, owner_id, address, city, state, house_rules, status, created_at, updated_at, description, property_type, max_guests, bedrooms, bathrooms, zip_code, title) FROM stdin;
a900225a-ad71-4621-83d7-649376ff1727	0f00f778-ca65-4526-9e4f-9da174143470	123 Main St	Springfield	DE	No smoking	SWAPPED	2025-09-17 20:24:49.9+03	2025-09-17 20:24:49.9+03	Description 1	1-bedroom	1	1	1	90210	Listing 1
894774ef-54f0-4247-943c-0f643233031d	feddfee1-af2d-4fed-a84a-2d3154c3795e	123 Main St	Springfield	LA	No no	SWAPPED	2025-09-17 20:24:56.11+03	2025-09-17 20:24:56.11+03	Description 2	3-bedroom	1	1	1	90210	Listing 2
\.


--
-- Data for Name: messages; Type: TABLE DATA; Schema: public; Owner: webe_db_user
--

COPY public.messages (message_id, sender_id, receiver_id, swap_id, content, is_read, sent_at, read_at) FROM stdin;
a4bfadbe-b576-425d-8993-79c4b5776c20	0f00f778-ca65-4526-9e4f-9da174143470	feddfee1-af2d-4fed-a84a-2d3154c3795e	\N	Hii	t	2025-09-17 20:27:52.445+03	2025-09-17 20:28:04.335+03
1f9f559e-c71e-4eb2-bcf2-c862a985ddd9	feddfee1-af2d-4fed-a84a-2d3154c3795e	0f00f778-ca65-4526-9e4f-9da174143470	\N	Hello too, your requested for my listing, is this right?	t	2025-09-17 20:28:23.925+03	2025-09-23 08:19:25.336+03
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: webe_db_user
--

COPY public.notifications (notification_id, user_id, type, content, is_read, created_at, swap_request_id, listing_id, message_id, agreement_id, is_delivered, delivered_at, icon, title) FROM stdin;
615c44cb-2156-4d70-8b5c-d1b264589222	0f00f778-ca65-4526-9e4f-9da174143470	MESSAGE	You have a new message from Victor Juma: Hello too, your requested for my listing, is this ...	t	2025-09-17 20:28:23.937+03	\N	\N	\N	\N	t	2025-09-17 17:28:23.947	pi pi-inbox	New Message
01a53f10-c8bb-44f8-9098-0775e739d4b0	0f00f778-ca65-4526-9e4f-9da174143470	SWAP_ACCEPTED	Your swap request for 123 Main St has been accepted!	t	2025-09-17 20:26:48.673+03	3f8ae577-4625-4bf8-ac33-638727a4413d	894774ef-54f0-4247-943c-0f643233031d	\N	\N	t	2025-09-17 17:26:48.688	pi pi-check-circle	Swap Approved
f39f23ed-0164-4ba6-a32e-e06d04f808ca	feddfee1-af2d-4fed-a84a-2d3154c3795e	MESSAGE	You have a new message from Victor Oluoch: Hii	t	2025-09-17 20:27:52.483+03	\N	\N	\N	\N	t	2025-09-17 17:27:52.491	pi pi-inbox	New Message
a147fc3d-5d04-46a7-9e2d-5f2222d71b09	feddfee1-af2d-4fed-a84a-2d3154c3795e	SWAP_REQUEST	You have a new swap request from Victor Oluoch for your listing 123 Main St Springfield	t	2025-09-17 20:26:16.67+03	3f8ae577-4625-4bf8-ac33-638727a4413d	894774ef-54f0-4247-943c-0f643233031d	\N	\N	t	2025-09-17 17:26:16.686	pi pi-exchange	New Swap Request
\.


--
-- Data for Name: otps; Type: TABLE DATA; Schema: public; Owner: webe_db_user
--

COPY public.otps (otp_id, code_hash, user_id, expires_at, created_at, verified_at, purpose) FROM stdin;
8a52f224-8e3c-4186-9e62-b02f2d0fa899	$argon2id$v=19$m=65536,t=3,p=4$y/SzMHXtYgtOuyFaOZ49wg$DVGpXMHaPoushjxi8/wpucc0n/onOhUGkPcQaNAmpwE	0f00f778-ca65-4526-9e4f-9da174143470	2025-09-17 20:47:51.342+03	2025-09-17 20:17:51.549+03	2025-09-17 20:19:32.465+03	VERIFICATION
77c08cc1-e290-4af7-8f69-282634fa55b7	$argon2id$v=19$m=65536,t=3,p=4$fYjTHlo+sHP7S0bp67d9ag$hyZ9cy9pqBbaS2VurZNryyGpBZ3X/t2EmRA1p2b83F4	feddfee1-af2d-4fed-a84a-2d3154c3795e	2025-09-17 20:47:53.788+03	2025-09-17 20:17:53.992+03	2025-09-17 20:19:46.744+03	VERIFICATION
\.


--
-- Data for Name: reports; Type: TABLE DATA; Schema: public; Owner: webe_db_user
--

COPY public.reports (report_id, reporter_id, reported_user_id, reported_listing_id, reason, status, created_at, resolved_at) FROM stdin;
\.


--
-- Data for Name: reviews; Type: TABLE DATA; Schema: public; Owner: webe_db_user
--

COPY public.reviews (review_id, swap_id, reviewer_id, reviewee_id, listing_id, rating, cleanliness, accuracy, communication, comments, created_at) FROM stdin;
\.


--
-- Data for Name: sessions; Type: TABLE DATA; Schema: public; Owner: webe_db_user
--

COPY public.sessions (session_id, user_id, user_agent, browser_name, browser_version, os_name, os_version, device_vendor, device_model, device_type, ip_address, refresh_token_hash, active, created_at, last_activity) FROM stdin;
7a5048c2-d071-4f2a-bd81-813a75d83368	0f00f778-ca65-4526-9e4f-9da174143470	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36	Chrome	137.0.0.0	Linux	\N	\N	\N	\N	::1	$argon2id$v=19$m=65536,t=3,p=4$9Kv9frFEhRT9yp1jKRlqYw$VmF0D2W3peKopMRIB3J1UAIKsoAFkt5cfqM3Q9HgChw	t	2025-09-17 20:19:59.611+03	2025-09-17 20:19:59.609+03
7b3bfa7b-bd2d-47b3-a684-e8b4ccb325cf	feddfee1-af2d-4fed-a84a-2d3154c3795e	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36	Chrome	137.0.0.0	Linux	\N	\N	\N	\N	::1	$argon2id$v=19$m=65536,t=3,p=4$WPqnFBbghCgzdclvNeQBPQ$7h1p+nCk/YTprn1y2MFSi/VEcVRcXOAA+DcM1uaFk7c	t	2025-09-17 20:20:14.441+03	2025-09-17 20:20:14.44+03
b5b6526d-c09e-4c6b-8f21-748b02dc5798	0f00f778-ca65-4526-9e4f-9da174143470	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36	Chrome	140.0.0.0	Linux	\N	\N	\N	\N	::1	$argon2id$v=19$m=65536,t=3,p=4$TU/05lVUp5R6QXc33Sauxg$Tq8sknzmXg5WgtT2udG5t4O3YL/9yRdm/6ubudII+ms	t	2025-09-23 08:11:13.09+03	2025-09-23 08:18:58.532+03
\.


--
-- Data for Name: states; Type: TABLE DATA; Schema: public; Owner: webe_db_user
--

COPY public.states (id, name) FROM stdin;
1	Alabama
2	Alaska
3	Arizona
4	Arkansas
5	California
6	Colorado
7	Connecticut
8	Delaware
9	Florida
10	Georgia
11	Hawaii
12	Idaho
13	Illinois
14	Indiana
15	Iowa
16	Kansas
17	Kentucky
18	Louisiana
19	Maine
20	Maryland
21	Massachusetts
22	Michigan
23	Minnesota
24	Mississippi
25	Missouri
26	Montana
27	Nebraska
28	Nevada
29	New Hampshire
30	New Jersey
31	New Mexico
32	New York
33	North Carolina
34	North Dakota
35	Ohio
36	Oklahoma
37	Oregon
38	Pennsylvania
39	Rhode Island
40	South Carolina
41	South Dakota
42	Tennessee
43	Texas
44	Utah
45	Vermont
46	Virginia
47	Washington
48	West Virginia
49	Wisconsin
50	Wyoming
\.


--
-- Data for Name: swap_agreements; Type: TABLE DATA; Schema: public; Owner: webe_db_user
--

COPY public.swap_agreements (agreement_id, request_id, terms, requester_signature, requestee_signature, status, signed_at, deposit_amount, deposit_status, effective_from, effective_to, special_terms, marked_completed_at) FROM stdin;
8ba88e16-95d8-4b28-914c-908ca372c760	3f8ae577-4625-4bf8-ac33-638727a4413d	Standard swap agreement terms	\N	\N	ACTIVE	\N	\N	\N	2025-09-18 03:00:00+03	2025-09-27 03:00:00+03	\N	\N
\.


--
-- Data for Name: swap_requests; Type: TABLE DATA; Schema: public; Owner: webe_db_user
--

COPY public.swap_requests (request_id, requester_id, requested_listing_id, requester_listing_id, status, message, created_at, updated_at, start_date, end_date) FROM stdin;
3f8ae577-4625-4bf8-ac33-638727a4413d	0f00f778-ca65-4526-9e4f-9da174143470	894774ef-54f0-4247-943c-0f643233031d	a900225a-ad71-4621-83d7-649376ff1727	ACCEPTED	I really need this	2025-09-17 20:26:16.646+03	2025-09-17 20:26:48.628+03	2025-09-18 03:00:00+03	2025-09-27 03:00:00+03
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: webe_db_user
--

COPY public.users (user_id, email, password, name, phone, role, city, state, hashed_refresh_token, bio, profile_pic_url, is_verified, created_at, updated_at, username, id_type, id_number, address, zip_code, totp_secret, is_2fa_enabled, is_active) FROM stdin;
0f00f778-ca65-4526-9e4f-9da174143470	vicjuma945@gmail.com	$argon2id$v=19$m=65536,t=3,p=4$y4znUnMtkLVzSbZEUB9v9A$GLETRXvBSqnXcOjJplQ2dj2nPcEZ6BcXgErz90HXKIE	Victor Oluoch	+10728877619	USER	Springfield	DE	$argon2id$v=19$m=65536,t=3,p=4$9bpCMglKXnwirZbKzoZvHw$ZG11jdjG7+9mYOT6YGDWJUL/0+hDcQl05ZF/2MGck6I	Programmer	https://api.wwebee.org/avatars/8dd5ba69-b922-4bfc-a9f9-d7bb00a8d4c6.png	t	2025-09-17 20:17:51.311+03	2025-09-17 20:22:00.416+03	mouseinc	national_id	32136298	123 Main St	90210	\N	f	t
feddfee1-af2d-4fed-a84a-2d3154c3795e	mouseinctech@gmail.com	$argon2id$v=19$m=65536,t=3,p=4$U2IFA4AT/4lfVg65Nfma8A$4kryl5KklyVDqvUFE773tNGVE6N7OdsL7BOgJlJqh9s	Victor Juma	+10712345678	USER	Springfield	LA	$argon2id$v=19$m=65536,t=3,p=4$smuuWJGkSL5lei9EJkmRJA$2ngdVvAFNp8cW+95C1nrfiAZL/JZYBE83Zp+iB7mRuU	Programming	https://api.wwebee.org/avatars/1fa6eaf7-bacb-4527-a972-db191b06ed9d.png	t	2025-09-17 20:17:53.765+03	2025-09-17 20:22:04.689+03	oluochvee	national_id	12345567	123 Main St	90210	GQ5DS6LTMYRSMRTLOZRDOVDRJRISQKJ2OZ2DE525JNWWM532GI2Q	f	t
\.



--
-- Name: apartment_types_id_seq; Type: SEQUENCE SET; Schema: public; Owner: webe_db_user
--

SELECT pg_catalog.setval('public.apartment_types_id_seq', 14, true);


--
-- Name: house_rules_id_seq; Type: SEQUENCE SET; Schema: public; Owner: webe_db_user
--

SELECT pg_catalog.setval('public.house_rules_id_seq', 10, true);


--
-- Name: states_id_seq; Type: SEQUENCE SET; Schema: public; Owner: webe_db_user
--

SELECT pg_catalog.setval('public.states_id_seq', 50, true);


--
-- Name: _prisma_migrations _prisma_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public._prisma_migrations
    ADD CONSTRAINT _prisma_migrations_pkey PRIMARY KEY (id);


--
-- Name: amenities amenities_name_key; Type: CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.amenities
    ADD CONSTRAINT amenities_name_key UNIQUE (name);


--
-- Name: amenities amenities_pkey; Type: CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.amenities
    ADD CONSTRAINT amenities_pkey PRIMARY KEY (id);


--
-- Name: apartment_types apartment_types_pkey; Type: CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.apartment_types
    ADD CONSTRAINT apartment_types_pkey PRIMARY KEY (id);


--
-- Name: apartment_types apartment_types_type_name_key; Type: CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.apartment_types
    ADD CONSTRAINT apartment_types_type_name_key UNIQUE (type_name);


--
-- Name: availabilities availabilities_pkey; Type: CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.availabilities
    ADD CONSTRAINT availabilities_pkey PRIMARY KEY (availability_id);


--
-- Name: house_rules house_rules_pkey; Type: CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.house_rules
    ADD CONSTRAINT house_rules_pkey PRIMARY KEY (id);


--
-- Name: house_rules house_rules_rule_text_key; Type: CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.house_rules
    ADD CONSTRAINT house_rules_rule_text_key UNIQUE (rule_text);


--
-- Name: listing_amenities listing_amenities_pkey; Type: CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.listing_amenities
    ADD CONSTRAINT listing_amenities_pkey PRIMARY KEY (listing_id, amenity_id);


--
-- Name: listing_photos listing_photos_pkey; Type: CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.listing_photos
    ADD CONSTRAINT listing_photos_pkey PRIMARY KEY (photo_id);


--
-- Name: listing_preferred_amenities listing_preferred_amenities_pkey; Type: CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.listing_preferred_amenities
    ADD CONSTRAINT listing_preferred_amenities_pkey PRIMARY KEY (listing_id, id);


--
-- Name: listing_preferred_apartment_types listing_preferred_apartment_types_pkey; Type: CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.listing_preferred_apartment_types
    ADD CONSTRAINT listing_preferred_apartment_types_pkey PRIMARY KEY (listing_id, id);


--
-- Name: listing_preferred_house_rules listing_preferred_house_rules_pkey; Type: CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.listing_preferred_house_rules
    ADD CONSTRAINT listing_preferred_house_rules_pkey PRIMARY KEY (listing_id, id);


--
-- Name: listing_preferred_states listing_preferred_states_pkey; Type: CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.listing_preferred_states
    ADD CONSTRAINT listing_preferred_states_pkey PRIMARY KEY (listing_id, id);


--
-- Name: listings listings_pkey; Type: CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.listings
    ADD CONSTRAINT listings_pkey PRIMARY KEY (listing_id);


--
-- Name: messages messages_pkey; Type: CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.messages
    ADD CONSTRAINT messages_pkey PRIMARY KEY (message_id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (notification_id);


--
-- Name: otps otps_pkey; Type: CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.otps
    ADD CONSTRAINT otps_pkey PRIMARY KEY (otp_id);


--
-- Name: reports reports_pkey; Type: CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.reports
    ADD CONSTRAINT reports_pkey PRIMARY KEY (report_id);


--
-- Name: reviews reviews_pkey; Type: CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_pkey PRIMARY KEY (review_id);


--
-- Name: sessions sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_pkey PRIMARY KEY (session_id);


--
-- Name: states states_name_key; Type: CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.states
    ADD CONSTRAINT states_name_key UNIQUE (name);


--
-- Name: states states_pkey; Type: CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.states
    ADD CONSTRAINT states_pkey PRIMARY KEY (id);


--
-- Name: swap_agreements swap_agreements_pkey; Type: CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.swap_agreements
    ADD CONSTRAINT swap_agreements_pkey PRIMARY KEY (agreement_id);


--
-- Name: swap_requests swap_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.swap_requests
    ADD CONSTRAINT swap_requests_pkey PRIMARY KEY (request_id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (user_id);


--
-- Name: users users_username_key; Type: CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_key UNIQUE (username);


--
-- Name: zip_codes zip_codes_pkey; Type: CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.zip_codes
    ADD CONSTRAINT zip_codes_pkey PRIMARY KEY (zip_code);


--
-- Name: idx_availabilities_listing_id; Type: INDEX; Schema: public; Owner: webe_db_user
--

CREATE INDEX idx_availabilities_listing_id ON public.availabilities USING btree (listing_id);


--
-- Name: idx_listing_photos_listing_id; Type: INDEX; Schema: public; Owner: webe_db_user
--

CREATE INDEX idx_listing_photos_listing_id ON public.listing_photos USING btree (listing_id);


--
-- Name: idx_listing_preferred_amenities_amenity_id; Type: INDEX; Schema: public; Owner: webe_db_user
--

CREATE INDEX idx_listing_preferred_amenities_amenity_id ON public.listing_preferred_amenities USING btree (id);


--
-- Name: idx_listings_owner_id; Type: INDEX; Schema: public; Owner: webe_db_user
--

CREATE INDEX idx_listings_owner_id ON public.listings USING btree (owner_id);


--
-- Name: idx_listings_status_zip; Type: INDEX; Schema: public; Owner: webe_db_user
--

CREATE INDEX idx_listings_status_zip ON public.listings USING btree (status, zip_code);


--
-- Name: idx_listings_zip_available; Type: INDEX; Schema: public; Owner: webe_db_user
--

CREATE INDEX idx_listings_zip_available ON public.listings USING btree (zip_code) WHERE ((status = 'AVAILABLE'::public.listing_status) AND (zip_code IS NOT NULL));


--
-- Name: idx_listings_zip_code; Type: INDEX; Schema: public; Owner: webe_db_user
--

CREATE INDEX idx_listings_zip_code ON public.listings USING btree (zip_code);


--
-- Name: idx_listings_zip_status_covered; Type: INDEX; Schema: public; Owner: webe_db_user
--

CREATE INDEX idx_listings_zip_status_covered ON public.listings USING btree (zip_code, status) INCLUDE (title, city, state, property_type);


--
-- Name: idx_lpat_apartment_type_id; Type: INDEX; Schema: public; Owner: webe_db_user
--

CREATE INDEX idx_lpat_apartment_type_id ON public.listing_preferred_apartment_types USING btree (id);


--
-- Name: idx_lphr_rule_id; Type: INDEX; Schema: public; Owner: webe_db_user
--

CREATE INDEX idx_lphr_rule_id ON public.listing_preferred_house_rules USING btree (id);


--
-- Name: idx_lps_state_id; Type: INDEX; Schema: public; Owner: webe_db_user
--

CREATE INDEX idx_lps_state_id ON public.listing_preferred_states USING btree (id);


--
-- Name: idx_messages_read_at; Type: INDEX; Schema: public; Owner: webe_db_user
--

CREATE INDEX idx_messages_read_at ON public.messages USING btree (read_at) WHERE (read_at IS NOT NULL);


--
-- Name: idx_messages_receiver_id; Type: INDEX; Schema: public; Owner: webe_db_user
--

CREATE INDEX idx_messages_receiver_id ON public.messages USING btree (receiver_id);


--
-- Name: idx_messages_sender_id; Type: INDEX; Schema: public; Owner: webe_db_user
--

CREATE INDEX idx_messages_sender_id ON public.messages USING btree (sender_id);


--
-- Name: idx_notifications_agreement_id; Type: INDEX; Schema: public; Owner: webe_db_user
--

CREATE INDEX idx_notifications_agreement_id ON public.notifications USING btree (agreement_id);


--
-- Name: idx_notifications_listing_id; Type: INDEX; Schema: public; Owner: webe_db_user
--

CREATE INDEX idx_notifications_listing_id ON public.notifications USING btree (listing_id);


--
-- Name: idx_notifications_swap_request_id; Type: INDEX; Schema: public; Owner: webe_db_user
--

CREATE INDEX idx_notifications_swap_request_id ON public.notifications USING btree (swap_request_id);


--
-- Name: idx_notifications_user_id; Type: INDEX; Schema: public; Owner: webe_db_user
--

CREATE INDEX idx_notifications_user_id ON public.notifications USING btree (user_id);


--
-- Name: idx_otps_expires_at; Type: INDEX; Schema: public; Owner: webe_db_user
--

CREATE INDEX idx_otps_expires_at ON public.otps USING btree (expires_at);


--
-- Name: idx_otps_user_id; Type: INDEX; Schema: public; Owner: webe_db_user
--

CREATE INDEX idx_otps_user_id ON public.otps USING btree (user_id);


--
-- Name: idx_otps_user_unverified; Type: INDEX; Schema: public; Owner: webe_db_user
--

CREATE INDEX idx_otps_user_unverified ON public.otps USING btree (user_id) WHERE (verified_at IS NULL);


--
-- Name: idx_reports_reporter_id; Type: INDEX; Schema: public; Owner: webe_db_user
--

CREATE INDEX idx_reports_reporter_id ON public.reports USING btree (reporter_id);


--
-- Name: idx_reviews_swap_id; Type: INDEX; Schema: public; Owner: webe_db_user
--

CREATE INDEX idx_reviews_swap_id ON public.reviews USING btree (swap_id);


--
-- Name: idx_sessions_user_id; Type: INDEX; Schema: public; Owner: webe_db_user
--

CREATE INDEX idx_sessions_user_id ON public.sessions USING btree (user_id);


--
-- Name: idx_swap_agreements_dates; Type: INDEX; Schema: public; Owner: webe_db_user
--

CREATE INDEX idx_swap_agreements_dates ON public.swap_agreements USING btree (effective_from, effective_to);


--
-- Name: idx_swap_agreements_request_id; Type: INDEX; Schema: public; Owner: webe_db_user
--

CREATE INDEX idx_swap_agreements_request_id ON public.swap_agreements USING btree (request_id);


--
-- Name: idx_swap_requests_requested_listing_id; Type: INDEX; Schema: public; Owner: webe_db_user
--

CREATE INDEX idx_swap_requests_requested_listing_id ON public.swap_requests USING btree (requested_listing_id);


--
-- Name: idx_swap_requests_requester_id; Type: INDEX; Schema: public; Owner: webe_db_user
--

CREATE INDEX idx_swap_requests_requester_id ON public.swap_requests USING btree (requester_id);


--
-- Name: idx_zip_codes_coords; Type: INDEX; Schema: public; Owner: webe_db_user
--

CREATE INDEX idx_zip_codes_coords ON public.zip_codes USING btree (latitude, longitude);


--
-- Name: idx_zip_codes_lat_lon; Type: INDEX; Schema: public; Owner: webe_db_user
--

CREATE INDEX idx_zip_codes_lat_lon ON public.zip_codes USING btree (latitude, longitude);


--
-- Name: idx_zip_codes_lon_lat; Type: INDEX; Schema: public; Owner: webe_db_user
--

CREATE INDEX idx_zip_codes_lon_lat ON public.zip_codes USING btree (longitude, latitude);


--
-- Name: availabilities availabilities_listing_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.availabilities
    ADD CONSTRAINT availabilities_listing_id_fkey FOREIGN KEY (listing_id) REFERENCES public.listings(listing_id) ON DELETE CASCADE;


--
-- Name: listing_amenities fk_listing_amenities_amenity; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.listing_amenities
    ADD CONSTRAINT fk_listing_amenities_amenity FOREIGN KEY (amenity_id) REFERENCES public.amenities(id) ON DELETE CASCADE;


--
-- Name: listing_amenities fk_listing_amenities_listing; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.listing_amenities
    ADD CONSTRAINT fk_listing_amenities_listing FOREIGN KEY (listing_id) REFERENCES public.listings(listing_id) ON DELETE CASCADE;


--
-- Name: listing_preferred_amenities fk_listing_preferred_amenities_amenity; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.listing_preferred_amenities
    ADD CONSTRAINT fk_listing_preferred_amenities_amenity FOREIGN KEY (id) REFERENCES public.amenities(id) ON DELETE CASCADE;


--
-- Name: notifications fk_notifications_agreement; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT fk_notifications_agreement FOREIGN KEY (agreement_id) REFERENCES public.swap_agreements(agreement_id) ON DELETE SET NULL;


--
-- Name: otps fk_otp_user; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.otps
    ADD CONSTRAINT fk_otp_user FOREIGN KEY (user_id) REFERENCES public.users(user_id) ON DELETE CASCADE;


--
-- Name: sessions fk_sessions_user_id; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT fk_sessions_user_id FOREIGN KEY (user_id) REFERENCES public.users(user_id) ON DELETE CASCADE;


--
-- Name: listing_amenities listing_amenities_amenity_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.listing_amenities
    ADD CONSTRAINT listing_amenities_amenity_id_fkey FOREIGN KEY (amenity_id) REFERENCES public.amenities(id) ON DELETE CASCADE;


--
-- Name: listing_photos listing_photos_listing_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.listing_photos
    ADD CONSTRAINT listing_photos_listing_id_fkey FOREIGN KEY (listing_id) REFERENCES public.listings(listing_id) ON DELETE CASCADE;


--
-- Name: listing_preferred_amenities listing_preferred_amenities_listing_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.listing_preferred_amenities
    ADD CONSTRAINT listing_preferred_amenities_listing_id_fkey FOREIGN KEY (listing_id) REFERENCES public.listings(listing_id) ON DELETE CASCADE;


--
-- Name: listing_preferred_apartment_types listing_preferred_apartment_types_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.listing_preferred_apartment_types
    ADD CONSTRAINT listing_preferred_apartment_types_id_fkey FOREIGN KEY (id) REFERENCES public.apartment_types(id) ON DELETE CASCADE;


--
-- Name: listing_preferred_apartment_types listing_preferred_apartment_types_listing_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.listing_preferred_apartment_types
    ADD CONSTRAINT listing_preferred_apartment_types_listing_id_fkey FOREIGN KEY (listing_id) REFERENCES public.listings(listing_id) ON DELETE CASCADE;


--
-- Name: listing_preferred_house_rules listing_preferred_house_rules_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.listing_preferred_house_rules
    ADD CONSTRAINT listing_preferred_house_rules_id_fkey FOREIGN KEY (id) REFERENCES public.house_rules(id) ON DELETE CASCADE;


--
-- Name: listing_preferred_house_rules listing_preferred_house_rules_listing_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.listing_preferred_house_rules
    ADD CONSTRAINT listing_preferred_house_rules_listing_id_fkey FOREIGN KEY (listing_id) REFERENCES public.listings(listing_id) ON DELETE CASCADE;


--
-- Name: listing_preferred_states listing_preferred_states_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.listing_preferred_states
    ADD CONSTRAINT listing_preferred_states_id_fkey FOREIGN KEY (id) REFERENCES public.states(id) ON DELETE CASCADE;


--
-- Name: listing_preferred_states listing_preferred_states_listing_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.listing_preferred_states
    ADD CONSTRAINT listing_preferred_states_listing_id_fkey FOREIGN KEY (listing_id) REFERENCES public.listings(listing_id) ON DELETE CASCADE;


--
-- Name: listings listings_owner_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.listings
    ADD CONSTRAINT listings_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES public.users(user_id) ON DELETE CASCADE;


--
-- Name: messages messages_receiver_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.messages
    ADD CONSTRAINT messages_receiver_id_fkey FOREIGN KEY (receiver_id) REFERENCES public.users(user_id) ON DELETE CASCADE;


--
-- Name: messages messages_sender_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.messages
    ADD CONSTRAINT messages_sender_id_fkey FOREIGN KEY (sender_id) REFERENCES public.users(user_id) ON DELETE CASCADE;


--
-- Name: messages messages_swap_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.messages
    ADD CONSTRAINT messages_swap_id_fkey FOREIGN KEY (swap_id) REFERENCES public.swap_agreements(agreement_id) ON DELETE SET NULL;


--
-- Name: notifications notifications_listing_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_listing_id_fkey FOREIGN KEY (listing_id) REFERENCES public.listings(listing_id) ON DELETE CASCADE;


--
-- Name: notifications notifications_message_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_message_id_fkey FOREIGN KEY (message_id) REFERENCES public.messages(message_id) ON DELETE SET NULL;


--
-- Name: notifications notifications_swap_request_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_swap_request_id_fkey FOREIGN KEY (swap_request_id) REFERENCES public.swap_requests(request_id) ON DELETE CASCADE;


--
-- Name: notifications notifications_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(user_id) ON DELETE CASCADE;


--
-- Name: reports reports_reported_listing_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.reports
    ADD CONSTRAINT reports_reported_listing_id_fkey FOREIGN KEY (reported_listing_id) REFERENCES public.listings(listing_id) ON DELETE SET NULL;


--
-- Name: reports reports_reported_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.reports
    ADD CONSTRAINT reports_reported_user_id_fkey FOREIGN KEY (reported_user_id) REFERENCES public.users(user_id) ON DELETE SET NULL;


--
-- Name: reports reports_reporter_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.reports
    ADD CONSTRAINT reports_reporter_id_fkey FOREIGN KEY (reporter_id) REFERENCES public.users(user_id) ON DELETE CASCADE;


--
-- Name: reviews reviews_listing_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_listing_id_fkey FOREIGN KEY (listing_id) REFERENCES public.listings(listing_id) ON DELETE CASCADE;


--
-- Name: reviews reviews_reviewee_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_reviewee_id_fkey FOREIGN KEY (reviewee_id) REFERENCES public.users(user_id) ON DELETE CASCADE;


--
-- Name: reviews reviews_reviewer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_reviewer_id_fkey FOREIGN KEY (reviewer_id) REFERENCES public.users(user_id) ON DELETE CASCADE;


--
-- Name: reviews reviews_swap_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_swap_id_fkey FOREIGN KEY (swap_id) REFERENCES public.swap_agreements(agreement_id) ON DELETE CASCADE;


--
-- Name: swap_agreements swap_agreements_request_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.swap_agreements
    ADD CONSTRAINT swap_agreements_request_id_fkey FOREIGN KEY (request_id) REFERENCES public.swap_requests(request_id) ON DELETE CASCADE;


--
-- Name: swap_requests swap_requests_requested_listing_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.swap_requests
    ADD CONSTRAINT swap_requests_requested_listing_id_fkey FOREIGN KEY (requested_listing_id) REFERENCES public.listings(listing_id) ON DELETE CASCADE;


--
-- Name: swap_requests swap_requests_requester_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.swap_requests
    ADD CONSTRAINT swap_requests_requester_id_fkey FOREIGN KEY (requester_id) REFERENCES public.users(user_id) ON DELETE CASCADE;


--
-- Name: swap_requests swap_requests_requester_listing_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: webe_db_user
--

ALTER TABLE ONLY public.swap_requests
    ADD CONSTRAINT swap_requests_requester_listing_id_fkey FOREIGN KEY (requester_listing_id) REFERENCES public.listings(listing_id) ON DELETE CASCADE;


--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: webe_db_user
--

REVOKE USAGE ON SCHEMA public FROM PUBLIC;


--
-- PostgreSQL database dump complete
--

\unrestrict KsvI0KGbI9ocmjngXbrwHOsW2TR3FRO5K2rbISZkDxIO67h4GQ0hTbQYuYV0Jhn

