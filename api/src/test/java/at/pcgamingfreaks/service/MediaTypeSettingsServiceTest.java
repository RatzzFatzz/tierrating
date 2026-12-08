package at.pcgamingfreaks.service;

import at.pcgamingfreaks.exceptions.MediaSourceUnconfiguredException;
import at.pcgamingfreaks.model.db.MediaSourceConnection;
import at.pcgamingfreaks.model.db.MediaTypeSettings;
import at.pcgamingfreaks.model.db.User;
import at.pcgamingfreaks.model.dto.MediaTypeSettingsDTO;
import at.pcgamingfreaks.model.enums.MediaSource;
import at.pcgamingfreaks.model.enums.MediaType;
import at.pcgamingfreaks.model.repo.MediaSourceConnectionRepository;
import at.pcgamingfreaks.model.repo.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class MediaTypeSettingsServiceTest {
	@Mock
	UserRepository userRepository;

	@Mock
	MediaSourceConnectionRepository mediaSourceConnectionRepository;

	@InjectMocks
	MediaTypeSettingsService underTest;

	@Test
	void get_userNotFound() {
		when(userRepository.findByUsername("missing")).thenReturn(Optional.empty());

		assertThrows(UsernameNotFoundException.class, () -> underTest.get("missing", MediaSource.ANILIST, MediaType.ANIME));
	}

	@Test
	void get_userHasNoConnection() {
		when(userRepository.findByUsername("test")).thenReturn(Optional.of(new User()));

		assertThrows(MediaSourceUnconfiguredException.class, () -> underTest.get("test", MediaSource.ANILIST, MediaType.ANIME));
	}

	@Test
	void get_missingSettingsReturnsDefaults() {
		User user = userWithConnection();
		when(userRepository.findByUsername("test")).thenReturn(Optional.of(user));

		MediaTypeSettingsDTO result = underTest.get("test", MediaSource.ANILIST, MediaType.ANIME);

		assertTrue(result.getLoginPull());
		assertTrue(result.getAutoPush());
		assertFalse(result.getShowPublic());
		assertFalse(result.getHidden());
	}

	@Test
	void update_appliesOnlyProvidedSettings() {
		User user = userWithConnection();
		MediaTypeSettings settings = settingsFor(MediaType.ANIME);
		settings.setLoginPull(false);
		user.getConnections().get(MediaSource.ANILIST).putMediaTypeSettings(settings);
		when(userRepository.findByUsername("test")).thenReturn(Optional.of(user));

		MediaTypeSettingsDTO updates = new MediaTypeSettingsDTO();
		updates.setAutoPush(false);
		updates.setShowPublic(true);
		MediaTypeSettingsDTO result = underTest.update("test", MediaSource.ANILIST, MediaType.ANIME, updates);

		assertFalse(result.getLoginPull());
		assertFalse(result.getAutoPush());
		assertTrue(result.getShowPublic());
		assertFalse(result.getHidden());
		verify(mediaSourceConnectionRepository).save(user.getConnections().get(MediaSource.ANILIST));
	}

	@Test
	void update_lazilyCreatesMissingSettings() {
		User user = userWithConnection();
		when(userRepository.findByUsername("test")).thenReturn(Optional.of(user));

		MediaTypeSettingsDTO updates = new MediaTypeSettingsDTO();
		updates.setHidden(true);
		MediaTypeSettingsDTO result = underTest.update("test", MediaSource.ANILIST, MediaType.ANIME, updates);

		assertEquals(1, user.getConnections().get(MediaSource.ANILIST).getMediaTypeSettings().size());
		assertTrue(result.getLoginPull());
		assertTrue(result.getAutoPush());
		assertFalse(result.getShowPublic());
		assertTrue(result.getHidden());
		verify(mediaSourceConnectionRepository).save(user.getConnections().get(MediaSource.ANILIST));
	}

	private User userWithConnection() {
		User user = new User();
		MediaSourceConnection connection = new MediaSourceConnection();
		connection.setSource(MediaSource.ANILIST);
		user.putMediaSourceConnection(connection);
		return user;
	}

	private MediaTypeSettings settingsFor(MediaType type) {
		MediaTypeSettings settings = new MediaTypeSettings();
		settings.setType(type);
		return settings;
	}
}